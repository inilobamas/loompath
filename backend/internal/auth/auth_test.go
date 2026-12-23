package auth

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestRequireRoles(t *testing.T) {
	m := NewManager("0123456789abcdef0123456789abcdef", false)
	ok := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(200) })

	issue := func(role string) *http.Cookie {
		rec := httptest.NewRecorder()
		if err := m.Issue(rec, "u1", role); err != nil {
			t.Fatal(err)
		}
		return rec.Result().Cookies()[0]
	}
	do := func(admin bool, c *http.Cookie) int {
		req := httptest.NewRequest("GET", "/", nil)
		if c != nil {
			req.AddCookie(c)
		}
		rec := httptest.NewRecorder()
		m.Require(admin)(ok).ServeHTTP(rec, req)
		return rec.Code
	}
	if do(false, nil) != 401 {
		t.Error("no cookie should be 401")
	}
	if do(false, issue("member")) != 200 {
		t.Error("member ok")
	}
	if do(true, issue("member")) != 403 {
		t.Error("member on admin route should be 403")
	}
	if do(true, issue("admin")) != 200 {
		t.Error("admin ok")
	}
}

func TestLimiter(t *testing.T) {
	l := NewLimiter(2, time.Minute)
	if !l.Allow("a") || !l.Allow("a") || l.Allow("a") {
		t.Error("limiter should allow 2 then block")
	}
	if !l.Allow("b") {
		t.Error("separate key")
	}
}
