package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/mail"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"loompath/backend/internal/auth"
	"loompath/backend/internal/card"
	"loompath/backend/internal/config"
	"loompath/backend/internal/kyc"
	mailpkg "loompath/backend/internal/mail"
	"loompath/backend/internal/store"
)

type API struct {
	cfg    config.Config
	st     *store.Store
	auth   *auth.Manager
	signer *card.Signer
	mail   mailpkg.Sender
	rl     *auth.Limiter
}

func New(cfg config.Config, st *store.Store) *API {
	return &API{
		cfg: cfg, st: st,
		auth:   auth.NewManager(cfg.JWTSecret, cfg.CookieSecure),
		signer: card.NewSigner(cfg.JWTSecret),
		mail:   mailpkg.Sender{Host: cfg.SMTPHost, Port: cfg.SMTPPort, User: cfg.SMTPUser, Pass: cfg.SMTPPass, From: cfg.SMTPFrom},
		rl:     auth.NewLimiter(10, 10*time.Minute),
	}
}

func (a *API) Routes() http.Handler {
	r := chi.NewRouter()
	r.Route("/api", func(r chi.Router) {
		r.Use(a.originCheck)
		r.Post("/auth/register", a.register)
		r.Post("/auth/login", a.login)
		r.Post("/auth/logout", a.logout)
		r.Get("/auth/verify-email", a.verifyEmail)
		r.Get("/verify/{token}", a.publicVerify)

		r.Group(func(r chi.Router) {
			r.Use(a.auth.Require(false))
			r.Get("/me", a.me)
			r.Put("/me", a.updateMe)
			r.Post("/me/photo", a.uploadPhoto)
			r.Get("/me/photo", a.getPhoto)
			r.Post("/me/kyc/submit", a.submit)
			r.Post("/me/resend-verification", a.resendVerification)
			r.Get("/me/card", a.cardInfo)
			r.Get("/me/card/qr.png", a.cardQR)
		})
		r.Group(func(r chi.Router) {
			r.Use(a.auth.Require(true))
			r.Get("/admin/kyc", a.adminList)
			r.Get("/admin/members/{id}", a.adminMember)
			r.Get("/admin/members/{id}/photo", a.adminPhoto)
			r.Post("/admin/members/{id}/approve", a.adminApprove)
			r.Post("/admin/members/{id}/reject", a.adminReject)
		})
	})
	return r
}

// ---- helpers ----

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}

func fail(w http.ResponseWriter, code int, msg string) {
	writeJSON(w, code, map[string]string{"error": msg})
}

func serverErr(w http.ResponseWriter, err error) {
	log.Printf("internal error: %v", err)
	fail(w, http.StatusInternalServerError, "internal error")
}

func decode(w http.ResponseWriter, r *http.Request, v any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(v); err != nil {
		fail(w, http.StatusBadRequest, "invalid request body")
		return false
	}
	return true
}

// originCheck blocks cross-site state-changing requests (defence in depth on top of SameSite=Lax).
func (a *API) originCheck(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			if o := r.Header.Get("Origin"); o != "" && o != a.cfg.AppURL {
				fail(w, http.StatusForbidden, "bad origin")
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}

func clientIP(r *http.Request) string {
	if f := r.Header.Get("X-Forwarded-For"); f != "" {
		return strings.TrimSpace(strings.Split(f, ",")[0])
	}
	if h, _, err := net.SplitHostPort(r.RemoteAddr); err == nil {
		return h
	}
	return r.RemoteAddr
}

var phoneRe = regexp.MustCompile(`^\+[1-9][0-9]{7,14}$`)

// normPhone turns 08xx / 628xx / +628xx into E.164 (Indonesia default).
func normPhone(p string) string {
	p = strings.NewReplacer(" ", "", "-", "", "(", "", ")", "").Replace(p)
	switch {
	case strings.HasPrefix(p, "+"):
	case strings.HasPrefix(p, "0"):
		p = "+62" + p[1:]
	case strings.HasPrefix(p, "62"):
		p = "+" + p
	}
	return p
}

func (a *API) sendVerification(ctx context.Context, userID, email string) error {
	tok, hash, err := auth.NewToken()
	if err != nil {
		return err
	}
	if err := a.st.SaveVerification(ctx, userID, hash, time.Now().Add(24*time.Hour)); err != nil {
		return err
	}
	link := fmt.Sprintf("%s/member/verifikasi-email?token=%s", a.cfg.AppURL, tok)
	return a.mail.Send(email, "Verifikasi email LOOMPATH", "Halo!\n\nKlik tautan ini untuk memverifikasi email kamu (berlaku 24 jam):\n"+link+"\n\nDifferent Threads, One Journey.")
}

// ---- auth ----

func (a *API) register(w http.ResponseWriter, r *http.Request) {
	if !a.rl.Allow("reg:" + clientIP(r)) {
		fail(w, http.StatusTooManyRequests, "too many attempts")
		return
	}
	var in struct{ Email, Password, FullName, Phone string }
	if !decode(w, r, &in) {
		return
	}
	in.Email = strings.TrimSpace(in.Email)
	in.FullName = strings.TrimSpace(in.FullName)
	in.Phone = normPhone(in.Phone)
	if _, err := mail.ParseAddress(in.Email); err != nil || len(in.Email) > 254 {
		fail(w, http.StatusBadRequest, "email tidak valid")
		return
	}
	if len(in.Password) < 8 || len(in.Password) > 72 {
		fail(w, http.StatusBadRequest, "password 8-72 karakter")
		return
	}
	if l := len([]rune(in.FullName)); l < 2 || l > 100 {
		fail(w, http.StatusBadRequest, "nama lengkap tidak valid")
		return
	}
	if !phoneRe.MatchString(in.Phone) {
		fail(w, http.StatusBadRequest, "nomor telepon tidak valid")
		return
	}
	hash, err := auth.HashPassword(in.Password)
	if err != nil {
		serverErr(w, err)
		return
	}
	tok, th, err := auth.NewToken()
	if err != nil {
		serverErr(w, err)
		return
	}
	uid, err := a.st.CreateUser(r.Context(), in.Email, hash, in.FullName, in.Phone, "member", th, time.Now().Add(24*time.Hour))
	if errors.Is(err, store.ErrEmailUsed) {
		fail(w, http.StatusConflict, "email sudah terdaftar")
		return
	}
	if err != nil {
		serverErr(w, err)
		return
	}
	link := fmt.Sprintf("%s/member/verifikasi-email?token=%s", a.cfg.AppURL, tok)
	if err := a.mail.Send(in.Email, "Verifikasi email LOOMPATH", "Halo "+in.FullName+"!\n\nKlik tautan ini untuk memverifikasi email kamu (berlaku 24 jam):\n"+link+"\n\nDifferent Threads, One Journey."); err != nil {
		log.Printf("send verification mail failed: %v", err)
	}
	if err := a.auth.Issue(w, uid, "member"); err != nil {
		serverErr(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]string{"status": "registered"})
}

func (a *API) login(w http.ResponseWriter, r *http.Request) {
	if !a.rl.Allow("login:" + clientIP(r)) {
		fail(w, http.StatusTooManyRequests, "too many attempts")
		return
	}
	var in struct{ Email, Password string }
	if !decode(w, r, &in) {
		return
	}
	u, err := a.st.UserByEmail(r.Context(), in.Email)
	// constant-ish work whether or not the user exists
	if err != nil {
		auth.CheckPassword("$2a$12$0000000000000000000000000000000000000000000000000000.", in.Password)
		fail(w, http.StatusUnauthorized, "email atau password salah")
		return
	}
	if !auth.CheckPassword(u.PasswordHash, in.Password) {
		fail(w, http.StatusUnauthorized, "email atau password salah")
		return
	}
	if err := a.auth.Issue(w, u.ID, u.Role); err != nil {
		serverErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"role": u.Role})
}

func (a *API) logout(w http.ResponseWriter, r *http.Request) {
	a.auth.Clear(w)
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (a *API) verifyEmail(w http.ResponseWriter, r *http.Request) {
	t := r.URL.Query().Get("token")
	if t == "" {
		fail(w, http.StatusBadRequest, "token required")
		return
	}
	if err := a.st.VerifyEmail(r.Context(), auth.HashToken(t)); errors.Is(err, store.ErrNotFound) {
		fail(w, http.StatusBadRequest, "tautan tidak valid atau kedaluwarsa")
		return
	} else if err != nil {
		serverErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "verified"})
}

func (a *API) resendVerification(w http.ResponseWriter, r *http.Request) {
	cl := auth.FromContext(r.Context())
	if !a.rl.Allow("resend:" + cl.Subject) {
		fail(w, http.StatusTooManyRequests, "too many attempts")
		return
	}
	m, err := a.st.MemberByUser(r.Context(), cl.Subject)
	if err != nil {
		serverErr(w, err)
		return
	}
	if m.EmailVerified {
		writeJSON(w, http.StatusOK, map[string]string{"status": "already verified"})
		return
	}
	if err := a.sendVerification(r.Context(), cl.Subject, m.Email); err != nil {
		serverErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "sent"})
}

// ---- member ----

func (a *API) me(w http.ResponseWriter, r *http.Request) {
	cl := auth.FromContext(r.Context())
	m, err := a.st.MemberByUser(r.Context(), cl.Subject)
	if errors.Is(err, store.ErrNotFound) { // admin accounts have no member row
		writeJSON(w, http.StatusOK, map[string]any{"role": cl.Role, "member": nil})
		return
	}
	if err != nil {
		serverErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"role": cl.Role, "member": m})
}

func (a *API) updateMe(w http.ResponseWriter, r *http.Request) {
	cl := auth.FromContext(r.Context())
	var in struct {
		FullName, Phone, BirthDate, Gender, City, PrimaryActivity, EmergencyContactName, EmergencyContactPhone string
	}
	if !decode(w, r, &in) {
		return
	}
	p := store.ProfileInput{
		FullName: strings.TrimSpace(in.FullName), Phone: normPhone(in.Phone), BirthDate: in.BirthDate, Gender: in.Gender,
		City: strings.TrimSpace(in.City), PrimaryActivity: in.PrimaryActivity,
		EmergencyName: strings.TrimSpace(in.EmergencyContactName), EmergencyPhone: normPhone(in.EmergencyContactPhone),
	}
	if l := len([]rune(p.FullName)); l < 2 || l > 100 || !phoneRe.MatchString(p.Phone) {
		fail(w, http.StatusBadRequest, "nama atau telepon tidak valid")
		return
	}
	if p.BirthDate != "" {
		bd, err := time.Parse("2006-01-02", p.BirthDate)
		if err != nil || bd.After(time.Now().AddDate(-10, 0, 0)) || bd.Before(time.Now().AddDate(-100, 0, 0)) {
			fail(w, http.StatusBadRequest, "tanggal lahir tidak valid")
			return
		}
	}
	if p.Gender != "" && p.Gender != "male" && p.Gender != "female" {
		fail(w, http.StatusBadRequest, "gender tidak valid")
		return
	}
	switch p.PrimaryActivity {
	case "", "run", "strength", "ride", "swim":
	default:
		fail(w, http.StatusBadRequest, "aktivitas tidak valid")
		return
	}
	if p.EmergencyPhone != "" && !phoneRe.MatchString(p.EmergencyPhone) {
		fail(w, http.StatusBadRequest, "telepon kontak darurat tidak valid")
		return
	}
	if len(p.City) > 100 || len(p.EmergencyName) > 100 {
		fail(w, http.StatusBadRequest, "input terlalu panjang")
		return
	}
	if err := a.st.UpdateProfile(r.Context(), cl.Subject, p); errors.Is(err, kyc.ErrIllegal) {
		fail(w, http.StatusConflict, "profil tidak dapat diubah saat ini")
		return
	} else if err != nil {
		serverErr(w, err)
		return
	}
	a.me(w, r)
}

const maxPhoto = 3 << 20

var photoExt = map[string]string{"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}

func (a *API) uploadPhoto(w http.ResponseWriter, r *http.Request) {
	cl := auth.FromContext(r.Context())
	r.Body = http.MaxBytesReader(w, r.Body, maxPhoto+(64<<10))
	if err := r.ParseMultipartForm(maxPhoto); err != nil {
		fail(w, http.StatusRequestEntityTooLarge, "foto maksimal 3 MB")
		return
	}
	f, _, err := r.FormFile("photo")
	if err != nil {
		fail(w, http.StatusBadRequest, "field 'photo' diperlukan")
		return
	}
	defer f.Close()
	data, err := io.ReadAll(io.LimitReader(f, maxPhoto+1))
	if err != nil || len(data) > maxPhoto {
		fail(w, http.StatusRequestEntityTooLarge, "foto maksimal 3 MB")
		return
	}
	ext, ok := photoExt[http.DetectContentType(data)]
	if !ok {
		fail(w, http.StatusUnsupportedMediaType, "format harus JPEG, PNG, atau WebP")
		return
	}
	if err := os.MkdirAll(a.cfg.UploadDir, 0o750); err != nil {
		serverErr(w, err)
		return
	}
	name := uuid.NewString() + ext
	if err := os.WriteFile(filepath.Join(a.cfg.UploadDir, name), data, 0o640); err != nil {
		serverErr(w, err)
		return
	}
	old, err := a.st.SetPhoto(r.Context(), cl.Subject, name)
	if err != nil {
		os.Remove(filepath.Join(a.cfg.UploadDir, name))
		if errors.Is(err, kyc.ErrIllegal) {
			fail(w, http.StatusConflict, "foto tidak dapat diubah saat ini")
			return
		}
		serverErr(w, err)
		return
	}
	if old != "" {
		os.Remove(filepath.Join(a.cfg.UploadDir, filepath.Base(old)))
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "uploaded"})
}

func (a *API) getPhoto(w http.ResponseWriter, r *http.Request) {
	m, err := a.st.MemberByUser(r.Context(), auth.FromContext(r.Context()).Subject)
	if err != nil {
		fail(w, http.StatusNotFound, "not found")
		return
	}
	a.sendPhoto(w, r, m)
}

func (a *API) sendPhoto(w http.ResponseWriter, r *http.Request, m *store.Member) {
	if !m.HasPhoto {
		fail(w, http.StatusNotFound, "no photo")
		return
	}
	w.Header().Set("Cache-Control", "private, no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	http.ServeFile(w, r, filepath.Join(a.cfg.UploadDir, filepath.Base(*m.PhotoPath)))
}

func (a *API) submit(w http.ResponseWriter, r *http.Request) {
	cl := auth.FromContext(r.Context())
	switch err := a.st.Submit(r.Context(), cl.Subject); {
	case errors.Is(err, store.ErrIncomplete):
		fail(w, http.StatusUnprocessableEntity, "lengkapi profil, foto, dan verifikasi email terlebih dahulu")
	case errors.Is(err, kyc.ErrIllegal):
		fail(w, http.StatusConflict, "pengajuan tidak dapat dikirim pada status ini")
	case err != nil:
		serverErr(w, err)
	default:
		a.me(w, r)
	}
}

func (a *API) cardInfo(w http.ResponseWriter, r *http.Request) {
	m, err := a.st.MemberByUser(r.Context(), auth.FromContext(r.Context()).Subject)
	if err != nil || m.KYCStatus != "approved" || m.MemberNo == nil {
		fail(w, http.StatusForbidden, "kartu belum tersedia")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"memberNo": *m.MemberNo, "fullName": m.FullName, "primaryActivity": m.PrimaryActivity,
		"memberSince": m.ApprovedAt, "hasPhoto": m.HasPhoto,
		"verifyUrl": fmt.Sprintf("%s/verifikasi/%s", a.cfg.AppURL, a.signer.Token(*m.MemberNo)),
	})
}

func (a *API) cardQR(w http.ResponseWriter, r *http.Request) {
	m, err := a.st.MemberByUser(r.Context(), auth.FromContext(r.Context()).Subject)
	if err != nil || m.KYCStatus != "approved" || m.MemberNo == nil {
		fail(w, http.StatusForbidden, "kartu belum tersedia")
		return
	}
	png, err := card.QRPNG(fmt.Sprintf("%s/verifikasi/%s", a.cfg.AppURL, a.signer.Token(*m.MemberNo)), 512)
	if err != nil {
		serverErr(w, err)
		return
	}
	w.Header().Set("Content-Type", "image/png")
	w.Header().Set("Cache-Control", "private, max-age=3600")
	w.Write(png)
}

// publicVerify is what a scanned QR resolves to: name + status only, no contact data.
func (a *API) publicVerify(w http.ResponseWriter, r *http.Request) {
	no, err := a.signer.Parse(chi.URLParam(r, "token"))
	if err != nil {
		fail(w, http.StatusNotFound, "kartu tidak valid")
		return
	}
	m, err := a.st.MemberByNo(r.Context(), no)
	if err != nil || m.KYCStatus != "approved" {
		fail(w, http.StatusNotFound, "kartu tidak valid")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"valid": true, "memberNo": no, "fullName": m.FullName, "memberSince": m.ApprovedAt})
}

// ---- admin ----

func (a *API) adminList(w http.ResponseWriter, r *http.Request) {
	st := r.URL.Query().Get("status")
	if st == "" {
		st = "pending"
	}
	switch st {
	case "draft", "pending", "approved", "rejected":
	default:
		fail(w, http.StatusBadRequest, "status tidak valid")
		return
	}
	list, err := a.st.ListByStatus(r.Context(), st)
	if err != nil {
		serverErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, list)
}

// validID returns false (and writes 404) when the path id is not a UUID.
func validID(w http.ResponseWriter, id string) bool {
	if _, err := uuid.Parse(id); err != nil {
		fail(w, http.StatusNotFound, "not found")
		return false
	}
	return true
}

func (a *API) adminMember(w http.ResponseWriter, r *http.Request) {
	if !validID(w, chi.URLParam(r, "id")) {
		return
	}
	m, err := a.st.MemberByID(r.Context(), chi.URLParam(r, "id"))
	if errors.Is(err, store.ErrNotFound) || err != nil {
		fail(w, http.StatusNotFound, "not found")
		return
	}
	writeJSON(w, http.StatusOK, m)
}

func (a *API) adminPhoto(w http.ResponseWriter, r *http.Request) {
	if !validID(w, chi.URLParam(r, "id")) {
		return
	}
	m, err := a.st.MemberByID(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		fail(w, http.StatusNotFound, "not found")
		return
	}
	a.sendPhoto(w, r, m)
}

func (a *API) adminApprove(w http.ResponseWriter, r *http.Request) {
	if !validID(w, chi.URLParam(r, "id")) {
		return
	}
	no, err := a.st.Approve(r.Context(), chi.URLParam(r, "id"), auth.FromContext(r.Context()).Subject)
	switch {
	case errors.Is(err, store.ErrNotFound):
		fail(w, http.StatusNotFound, "not found")
	case errors.Is(err, kyc.ErrIllegal):
		fail(w, http.StatusConflict, "hanya pengajuan berstatus pending yang dapat disetujui")
	case err != nil:
		serverErr(w, err)
	default:
		writeJSON(w, http.StatusOK, map[string]string{"memberNo": no})
	}
}

func (a *API) adminReject(w http.ResponseWriter, r *http.Request) {
	if !validID(w, chi.URLParam(r, "id")) {
		return
	}
	var in struct{ Reason string }
	if !decode(w, r, &in) {
		return
	}
	in.Reason = strings.TrimSpace(in.Reason)
	if in.Reason == "" || len(in.Reason) > 500 {
		fail(w, http.StatusBadRequest, "alasan penolakan wajib (maks 500 karakter)")
		return
	}
	err := a.st.Reject(r.Context(), chi.URLParam(r, "id"), auth.FromContext(r.Context()).Subject, in.Reason)
	switch {
	case errors.Is(err, store.ErrNotFound):
		fail(w, http.StatusNotFound, "not found")
	case errors.Is(err, kyc.ErrIllegal):
		fail(w, http.StatusConflict, "hanya pengajuan berstatus pending yang dapat ditolak")
	case err != nil:
		serverErr(w, err)
	default:
		writeJSON(w, http.StatusOK, map[string]string{"status": "rejected"})
	}
}
