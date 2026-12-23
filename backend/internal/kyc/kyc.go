// Package kyc holds the verification state machine.
package kyc

import "errors"

type Status string

const (
	Draft    Status = "draft"
	Pending  Status = "pending"
	Approved Status = "approved"
	Rejected Status = "rejected"
)

var ErrIllegal = errors.New("illegal kyc transition")

var allowed = map[Status][]Status{
	Draft:    {Pending},
	Rejected: {Pending},
	Pending:  {Approved, Rejected},
}

// CanTransition reports whether from -> to is allowed.
func CanTransition(from, to Status) bool {
	for _, t := range allowed[from] {
		if t == to {
			return true
		}
	}
	return false
}

func Check(from, to Status) error {
	if !CanTransition(from, to) {
		return ErrIllegal
	}
	return nil
}
