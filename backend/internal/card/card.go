// Package card signs member-number tokens embedded in the QR code.
package card

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"strings"

	qrcode "github.com/skip2/go-qrcode"
)

type Signer struct{ key []byte }

func NewSigner(secret string) *Signer { return &Signer{[]byte(secret + ":card")} }

func (s *Signer) mac(msg string) string {
	h := hmac.New(sha256.New, s.key)
	h.Write([]byte(msg))
	return base64.RawURLEncoding.EncodeToString(h.Sum(nil)[:16])
}

// Token = base64url(memberNo).mac
func (s *Signer) Token(memberNo string) string {
	p := base64.RawURLEncoding.EncodeToString([]byte(memberNo))
	return p + "." + s.mac(p)
}

func (s *Signer) Parse(token string) (string, error) {
	p, m, ok := strings.Cut(token, ".")
	if !ok || !hmac.Equal([]byte(m), []byte(s.mac(p))) {
		return "", errors.New("invalid token")
	}
	b, err := base64.RawURLEncoding.DecodeString(p)
	if err != nil {
		return "", err
	}
	return string(b), nil
}

func QRPNG(content string, size int) ([]byte, error) {
	return qrcode.Encode(content, qrcode.Medium, size)
}
