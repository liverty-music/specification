#!/usr/bin/env bash
# Create or reuse one worktree of a change (change-workflow skill).
# Usage: add-worktree.sh <repo-checkout> <worktree-path> <branch> [<store-checkout>]
# <store-checkout> is the specification worktree of the change. A repository that uses the store needs it
# (`store:` with `checkout: dedicated` in openspec/config.yaml): openspec run in the new worktree then reads
# and writes there.
# Prints "created", "attached" (existing branch, here or on origin, new directory) or "reused" (existing directory), then how
# far the worktree is behind origin/main. Never deletes or resets anything.
set -euo pipefail

R=$1 W=$2 B=$3 STORE=${4:-}
git -C "$R" fetch -q origin

if [ -d "$W" ]; then
  echo "reused $W"
else
  if git -C "$R" show-ref --verify --quiet "refs/heads/$B"; then
    git -C "$R" worktree add -q "$W" "$B"
    echo "attached $W ($B)"
  elif git -C "$R" show-ref --verify --quiet "refs/remotes/origin/$B"; then
    git -C "$R" worktree add -q "$W" -b "$B" --track "origin/$B"
    echo "attached $W (origin/$B)"
  else
    git -C "$R" worktree add -q "$W" -b "$B" origin/main
    echo "created $W ($B)"
  fi
  # Copy the gitignored files .worktreeinclude lists, as `claude --worktree` would. Only into a new
  # directory: a reused worktree keeps its own copies.
  if [ -f "$R/.worktreeinclude" ]; then
    (cd "$R" && git ls-files --others --ignored --exclude-from=.worktreeinclude \
      | while read -r f; do mkdir -p "$(dirname "$W/$f")"; cp -p "$f" "$W/$f"; echo "copied $f"; done)
  fi
fi

if grep -qs 'checkout: dedicated' "$W/openspec/config.yaml"; then
  if [ -z "$STORE" ]; then
    echo "error: $W uses a dedicated store checkout; pass the change's specification worktree as the 4th argument" >&2
    exit 1
  fi
  (cd "$W" && openspec store bind "$STORE")
fi

echo "behind origin/main: $(git -C "$W" rev-list --count HEAD..origin/main)"
