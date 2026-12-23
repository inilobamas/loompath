package mail

import (
	"log"
	"net/smtp"
)

type Sender struct {
	Host, Port, User, Pass, From string
}

// Send delivers via SMTP; with no SMTP_HOST configured it logs the message (dev mode).
func (s Sender) Send(to, subject, body string) error {
	if s.Host == "" {
		log.Printf("[mail:dev] to=%s subject=%q\n%s", to, subject, body)
		return nil
	}
	msg := []byte("From: " + s.From + "\r\nTo: " + to + "\r\nSubject: " + subject + "\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n" + body)
	var a smtp.Auth
	if s.User != "" {
		a = smtp.PlainAuth("", s.User, s.Pass, s.Host)
	}
	return smtp.SendMail(s.Host+":"+s.Port, a, s.From, []string{to}, msg)
}
