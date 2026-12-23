package card

import "testing"

func TestToken(t *testing.T) {
	s := NewSigner("secret-secret-secret-secret-secret")
	tok := s.Token("LP-26-000001")
	got, err := s.Parse(tok)
	if err != nil || got != "LP-26-000001" {
		t.Fatalf("roundtrip failed: %v %q", err, got)
	}
	if _, err := s.Parse(tok + "x"); err == nil {
		t.Error("tampered mac accepted")
	}
	if _, err := NewSigner("other-other-other-other-other-oth").Parse(tok); err == nil {
		t.Error("wrong key accepted")
	}
}
