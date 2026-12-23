package kyc

import "testing"

func TestTransitions(t *testing.T) {
	ok := [][2]Status{{Draft, Pending}, {Rejected, Pending}, {Pending, Approved}, {Pending, Rejected}}
	for _, c := range ok {
		if !CanTransition(c[0], c[1]) {
			t.Errorf("%s->%s should be allowed", c[0], c[1])
		}
	}
	bad := [][2]Status{{Draft, Approved}, {Draft, Rejected}, {Approved, Pending}, {Approved, Rejected}, {Rejected, Approved}, {Pending, Draft}, {Pending, Pending}}
	for _, c := range bad {
		if CanTransition(c[0], c[1]) {
			t.Errorf("%s->%s should be illegal", c[0], c[1])
		}
	}
}
