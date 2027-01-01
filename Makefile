.PHONY: lint breaking fix words diagrams check

# GATE_LOCK: in a commit gate, the local hooks pass a command here that runs its
# arguments while no other gate runs a heavy command (dotfiles
# .claude/hooks/gate-lock.sh). Put it before a command that keeps several CPUs
# busy for more than a few seconds. Nothing here does: `lint` takes 0.6 seconds.

## lint: buf lint + format check. Breaking change detection is `make breaking`:
## an intended breaking change passes CI with the `buf skip breaking` label,
## which a local pre-commit gate cannot see, so it is not part of lint.
lint:
	buf lint
	buf format -d --exit-code

## breaking: breaking change detection against origin/main (CI runs it on
## every PR unless the `buf skip breaking` label is applied)
breaking:
	buf breaking --against '.git#branch=origin/main'

## fix: auto-fix formatting
fix:
	buf format -w

## words: reject words no entity defines (tenant, operator, seller, buyer,
## applicant) in proto/, docs/, openspec/specs/ and openspec/schemas/
words:
	python3 scripts/check-forbidden-words.py

## diagrams: story eventmodeling, entity events and usecase sequence
## diagrams match their spec text
diagrams:
	python3 scripts/check-diagrams.py

## check: full local pre-commit check
check: lint words diagrams
