package store

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"loompath/backend/internal/kyc"
)

var (
	ErrNotFound  = errors.New("not found")
	ErrEmailUsed = errors.New("email already registered")
)

type Store struct{ Pool *pgxpool.Pool }

func New(p *pgxpool.Pool) *Store { return &Store{p} }

type User struct {
	ID, Email, PasswordHash, Role string
	EmailVerifiedAt               *time.Time
}

type Member struct {
	ID                    string     `json:"id"`
	Email                 string     `json:"email"`
	EmailVerified         bool       `json:"emailVerified"`
	FullName              string     `json:"fullName"`
	Phone                 string     `json:"phone"`
	BirthDate             *string    `json:"birthDate"`
	Gender                *string    `json:"gender"`
	City                  *string    `json:"city"`
	PrimaryActivity       *string    `json:"primaryActivity"`
	EmergencyContactName  *string    `json:"emergencyContactName"`
	EmergencyContactPhone *string    `json:"emergencyContactPhone"`
	HasPhoto              bool       `json:"hasPhoto"`
	PhotoPath             *string    `json:"-"`
	KYCStatus             string     `json:"kycStatus"`
	RejectReason          *string    `json:"rejectReason"`
	MemberNo              *string    `json:"memberNo"`
	ApprovedAt            *time.Time `json:"approvedAt"`
	CreatedAt             time.Time  `json:"createdAt"`
}

const memberCols = `m.id, u.email, u.email_verified_at IS NOT NULL, m.full_name, m.phone, to_char(m.birth_date,'YYYY-MM-DD'),
 m.gender, m.city, m.primary_activity, m.emergency_contact_name, m.emergency_contact_phone, m.photo_path,
 m.kyc_status, m.kyc_reject_reason, m.member_no, m.approved_at, m.created_at`

func scanMember(row pgx.Row) (*Member, error) {
	var m Member
	err := row.Scan(&m.ID, &m.Email, &m.EmailVerified, &m.FullName, &m.Phone, &m.BirthDate, &m.Gender, &m.City,
		&m.PrimaryActivity, &m.EmergencyContactName, &m.EmergencyContactPhone, &m.PhotoPath,
		&m.KYCStatus, &m.RejectReason, &m.MemberNo, &m.ApprovedAt, &m.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	m.HasPhoto = m.PhotoPath != nil && *m.PhotoPath != ""
	return &m, nil
}

func (s *Store) CreateUser(ctx context.Context, email, hash, fullName, phone, role string, tokenHash string, tokenExp time.Time) (userID string, err error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	err = tx.QueryRow(ctx, `INSERT INTO users(email,password_hash,role) VALUES($1,$2,$3) RETURNING id`, email, hash, role).Scan(&userID)
	var pe *pgconn.PgError
	if errors.As(err, &pe) && pe.Code == "23505" {
		return "", ErrEmailUsed
	}
	if err != nil {
		return "", err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO members(user_id,full_name,phone) VALUES($1,$2,$3)`, userID, fullName, phone); err != nil {
		return "", err
	}
	if tokenHash != "" {
		if _, err = tx.Exec(ctx, `INSERT INTO email_verifications(token_hash,user_id,expires_at) VALUES($1,$2,$3)`, tokenHash, userID, tokenExp); err != nil {
			return "", err
		}
	}
	return userID, tx.Commit(ctx)
}

func (s *Store) UserByEmail(ctx context.Context, email string) (*User, error) {
	var u User
	err := s.Pool.QueryRow(ctx, `SELECT id,email,password_hash,role,email_verified_at FROM users WHERE lower(email)=lower($1)`, email).
		Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Role, &u.EmailVerifiedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	return &u, err
}

// VerifyEmail consumes a token and marks the email verified.
func (s *Store) VerifyEmail(ctx context.Context, tokenHash string) error {
	tag, err := s.Pool.Exec(ctx, `
WITH t AS (DELETE FROM email_verifications WHERE token_hash=$1 AND expires_at>now() RETURNING user_id)
UPDATE users SET email_verified_at=now() WHERE id IN (SELECT user_id FROM t)`, tokenHash)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (s *Store) SaveVerification(ctx context.Context, userID, tokenHash string, exp time.Time) error {
	_, err := s.Pool.Exec(ctx, `INSERT INTO email_verifications(token_hash,user_id,expires_at) VALUES($1,$2,$3)`, tokenHash, userID, exp)
	return err
}

func (s *Store) MemberByUser(ctx context.Context, userID string) (*Member, error) {
	return scanMember(s.Pool.QueryRow(ctx, `SELECT `+memberCols+` FROM members m JOIN users u ON u.id=m.user_id WHERE m.user_id=$1`, userID))
}

func (s *Store) MemberByID(ctx context.Context, id string) (*Member, error) {
	return scanMember(s.Pool.QueryRow(ctx, `SELECT `+memberCols+` FROM members m JOIN users u ON u.id=m.user_id WHERE m.id=$1`, id))
}

func (s *Store) MemberByNo(ctx context.Context, no string) (*Member, error) {
	return scanMember(s.Pool.QueryRow(ctx, `SELECT `+memberCols+` FROM members m JOIN users u ON u.id=m.user_id WHERE m.member_no=$1`, no))
}

func (s *Store) ListByStatus(ctx context.Context, status string) ([]Member, error) {
	rows, err := s.Pool.Query(ctx, `SELECT `+memberCols+` FROM members m JOIN users u ON u.id=m.user_id WHERE m.kyc_status=$1 ORDER BY m.updated_at LIMIT 200`, status)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Member{}
	for rows.Next() {
		m, err := scanMember(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *m)
	}
	return out, rows.Err()
}

type ProfileInput struct {
	FullName, Phone                                                         string
	BirthDate, Gender, City, PrimaryActivity, EmergencyName, EmergencyPhone string
}

// UpdateProfile edits the profile; not allowed while pending review or after approval.
func (s *Store) UpdateProfile(ctx context.Context, userID string, p ProfileInput) error {
	tag, err := s.Pool.Exec(ctx, `
UPDATE members SET full_name=$2, phone=$3, birth_date=NULLIF($4,'')::date, gender=NULLIF($5,''), city=NULLIF($6,''),
 primary_activity=NULLIF($7,''), emergency_contact_name=NULLIF($8,''), emergency_contact_phone=NULLIF($9,''), updated_at=now()
WHERE user_id=$1 AND kyc_status IN ('draft','rejected')`,
		userID, p.FullName, p.Phone, p.BirthDate, p.Gender, p.City, p.PrimaryActivity, p.EmergencyName, p.EmergencyPhone)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return kyc.ErrIllegal
	}
	return nil
}

func (s *Store) SetPhoto(ctx context.Context, userID, path string) (old string, err error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	var cur *string
	var st string
	if err = tx.QueryRow(ctx, `SELECT photo_path, kyc_status FROM members WHERE user_id=$1 FOR UPDATE`, userID).Scan(&cur, &st); err != nil {
		return "", err
	}
	if st != "draft" && st != "rejected" {
		return "", kyc.ErrIllegal
	}
	if _, err = tx.Exec(ctx, `UPDATE members SET photo_path=$2, updated_at=now() WHERE user_id=$1`, userID, path); err != nil {
		return "", err
	}
	if cur != nil {
		old = *cur
	}
	return old, tx.Commit(ctx)
}

var ErrIncomplete = errors.New("profile incomplete")

// Submit moves draft/rejected -> pending after checking completeness.
func (s *Store) Submit(ctx context.Context, userID string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var id, st string
	var complete, verified bool
	err = tx.QueryRow(ctx, `
SELECT m.id, m.kyc_status,
 (m.birth_date IS NOT NULL AND m.gender IS NOT NULL AND m.city IS NOT NULL AND m.primary_activity IS NOT NULL
  AND m.emergency_contact_name IS NOT NULL AND m.emergency_contact_phone IS NOT NULL AND m.photo_path IS NOT NULL),
 u.email_verified_at IS NOT NULL
FROM members m JOIN users u ON u.id=m.user_id WHERE m.user_id=$1 FOR UPDATE OF m`, userID).Scan(&id, &st, &complete, &verified)
	if err != nil {
		return err
	}
	if err := kyc.Check(kyc.Status(st), kyc.Pending); err != nil {
		return err
	}
	if !complete || !verified {
		return ErrIncomplete
	}
	if _, err = tx.Exec(ctx, `UPDATE members SET kyc_status='pending', kyc_reject_reason=NULL, updated_at=now() WHERE id=$1`, id); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO kyc_events(member_id,from_status,to_status,actor_id) VALUES($1,$2,'pending',$3)`, id, st, userID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// Approve assigns the member number atomically.
func (s *Store) Approve(ctx context.Context, memberID, adminID string) (string, error) {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)
	var st string
	if err = tx.QueryRow(ctx, `SELECT kyc_status FROM members WHERE id=$1 FOR UPDATE`, memberID).Scan(&st); errors.Is(err, pgx.ErrNoRows) {
		return "", ErrNotFound
	} else if err != nil {
		return "", err
	}
	if err := kyc.Check(kyc.Status(st), kyc.Approved); err != nil {
		return "", err
	}
	var n int64
	if err = tx.QueryRow(ctx, `SELECT nextval('member_no_seq')`).Scan(&n); err != nil {
		return "", err
	}
	no := fmt.Sprintf("LP-%02d-%06d", time.Now().Year()%100, n)
	if _, err = tx.Exec(ctx, `UPDATE members SET kyc_status='approved', member_no=$2, approved_at=now(), kyc_reviewed_by=$3, kyc_reviewed_at=now(), kyc_reject_reason=NULL, updated_at=now() WHERE id=$1`, memberID, no, adminID); err != nil {
		return "", err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO kyc_events(member_id,from_status,to_status,actor_id) VALUES($1,'pending','approved',$2)`, memberID, adminID); err != nil {
		return "", err
	}
	return no, tx.Commit(ctx)
}

func (s *Store) Reject(ctx context.Context, memberID, adminID, reason string) error {
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var st string
	if err = tx.QueryRow(ctx, `SELECT kyc_status FROM members WHERE id=$1 FOR UPDATE`, memberID).Scan(&st); errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	} else if err != nil {
		return err
	}
	if err := kyc.Check(kyc.Status(st), kyc.Rejected); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `UPDATE members SET kyc_status='rejected', kyc_reject_reason=$2, kyc_reviewed_by=$3, kyc_reviewed_at=now(), updated_at=now() WHERE id=$1`, memberID, reason, adminID); err != nil {
		return err
	}
	if _, err = tx.Exec(ctx, `INSERT INTO kyc_events(member_id,from_status,to_status,actor_id,note) VALUES($1,'pending','rejected',$2,$3)`, memberID, adminID, reason); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
