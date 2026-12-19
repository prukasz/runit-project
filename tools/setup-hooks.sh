#!/usr/bin/env sh
# Activates repo git hooks (core.hooksPath) in root and every submodule that ships tools/git-hooks/.
set -eu

ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"

for rel in . runit-esp runit-app; do
  dir="$ROOT/$rel"
  if [ -d "$dir/tools/git-hooks" ]; then
    for h in pre-commit pre-push; do
      [ -f "$dir/tools/git-hooks/$h" ] && chmod +x "$dir/tools/git-hooks/$h"
    done
    git -C "$dir" config core.hooksPath tools/git-hooks
    echo "Enabled hooks in $rel -> tools/git-hooks"
  fi
done
