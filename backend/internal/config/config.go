package config

import (
	"fmt"
	"os"
	"strings"
)

type Config struct {
	Addr         string
	DatabaseURL  string
	JWTSecret    string
	AppURL       string // public origin of the Next.js site, used for CSRF origin check + links
	UploadDir    string
	SMTPHost     string
	SMTPPort     string
	SMTPUser     string
	SMTPPass     string
	SMTPFrom     string
	CookieSecure bool
}

func get(k, d string) string {
	if v := strings.TrimSpace(os.Getenv(k)); v != "" {
		return v
	}
	return d
}

func Load() (Config, error) {
	c := Config{
		Addr:        get("ADDR", ":8080"),
		DatabaseURL: get("DATABASE_URL", ""),
		JWTSecret:   get("JWT_SECRET", ""),
		AppURL:      strings.TrimRight(get("APP_URL", "http://localhost:3000"), "/"),
		UploadDir:   get("UPLOAD_DIR", "./uploads"),
		SMTPHost:    get("SMTP_HOST", ""),
		SMTPPort:    get("SMTP_PORT", "587"),
		SMTPUser:    get("SMTP_USER", ""),
		SMTPPass:    get("SMTP_PASS", ""),
		SMTPFrom:    get("SMTP_FROM", "LOOMPATH <no-reply@loompath.id>"),
	}
	c.CookieSecure = strings.HasPrefix(c.AppURL, "https://")
	if c.DatabaseURL == "" {
		return c, fmt.Errorf("DATABASE_URL is required")
	}
	if len(c.JWTSecret) < 32 {
		return c, fmt.Errorf("JWT_SECRET must be at least 32 characters")
	}
	return c, nil
}
