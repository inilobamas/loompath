// Usage: go run ./cmd/seed-admin <email> <password>
package main

import (
	"context"
	"log"
	"os"

	"loompath/backend/internal/auth"
	"loompath/backend/internal/config"
	"loompath/backend/internal/db"
)

func main() {
	if len(os.Args) != 3 {
		log.Fatal("usage: seed-admin <email> <password>")
	}
	cfg, err := config.Load()
	if err != nil {
		log.Fatal(err)
	}
	ctx := context.Background()
	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()
	if err := db.Migrate(ctx, pool); err != nil {
		log.Fatal(err)
	}
	if len(os.Args[2]) < 12 {
		log.Fatal("admin password must be at least 12 characters")
	}
	h, err := auth.HashPassword(os.Args[2])
	if err != nil {
		log.Fatal(err)
	}
	_, err = pool.Exec(ctx, `INSERT INTO users(email,password_hash,role,email_verified_at) VALUES($1,$2,'admin',now())
ON CONFLICT (lower(email)) DO UPDATE SET password_hash=EXCLUDED.password_hash, role='admin'`, os.Args[1], h)
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("admin %s ready", os.Args[1])
}
