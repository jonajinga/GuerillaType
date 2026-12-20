#!/usr/bin/env bash
# Make the one fresh commit the public repository starts from.
#
# Run it on main, with every piece of work in flight merged, from the root
# of a checkout:
#
#   bash scripts/make-public-commit.sh            # branch: public-main
#   bash scripts/make-public-commit.sh my-branch  # or a name of your own
#
# It refuses to run unless the working tree is clean and
# `npm run public-clean` passes. Then it makes a new branch holding one
# commit with no parents: the tree of the current commit, exactly, authored
# and committed by "GuerillaType contributors". The checkout, the current
# branch and every existing commit are left as they were.
#
# It never pushes. It prints the commands that would replace main on GitHub
# and delete every other branch and tag there; read them, then run them
# yourself.
set -euo pipefail

BRANCH="${1:-public-main}"
NAME="GuerillaType contributors"
EMAIL="contributors@guerillatype.invalid"
MESSAGE="GuerillaType: a free typing tutor, dedicated to the public domain

GuerillaType's own code and words are dedicated to the public domain under
CC0 1.0 Universal (LICENSE). Material from others keeps its own license,
listed in THIRD-PARTY-NOTICES.md."
REMOTE="${PUBLIC_REMOTE:-origin}"

fail() { echo "make-public-commit: $*" >&2; exit 1; }

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || fail "not inside a git checkout."
cd "$ROOT"

# 1. A clean tree: no changes, staged or not, and no untracked files.
if [ -n "$(git status --porcelain)" ]; then
  git status --short | head -20 >&2
  fail "the working tree is not clean. Commit or remove the changes above, then run this again."
fi

# 2. The branch name is free.
if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  fail "a branch named $BRANCH already exists. Delete it (git branch -D $BRANCH) or pass another name."
fi

CURRENT="$(git rev-parse --abbrev-ref HEAD)"
if [ "$CURRENT" != "main" ]; then
  echo "make-public-commit: note: you are on $CURRENT, not main. The commit will hold $CURRENT's tree." >&2
fi
if git rev-parse --verify --quiet "$REMOTE/main" >/dev/null; then
  if [ "$(git rev-parse HEAD)" != "$(git rev-parse "$REMOTE/main")" ]; then
    echo "make-public-commit: note: HEAD is not $REMOTE/main. The commit will hold HEAD's tree, not what is live." >&2
  fi
fi

# 3. The repository names no person and no business, speaks only of its own
#    features, and does not talk about money.
echo "make-public-commit: running npm run public-clean ..."
if ! npm run --silent public-clean; then
  fail "npm run public-clean failed. Clean every hit it lists, commit, and run this again."
fi

# 4. One commit with no parents, holding exactly HEAD's tree.
TREE="$(git rev-parse "HEAD^{tree}")"
COMMIT="$(
  GIT_AUTHOR_NAME="$NAME" GIT_AUTHOR_EMAIL="$EMAIL" \
  GIT_COMMITTER_NAME="$NAME" GIT_COMMITTER_EMAIL="$EMAIL" \
  git commit-tree --no-gpg-sign "$TREE" -m "$MESSAGE"
)"
[ "$(git rev-list --parents -n 1 "$COMMIT" | awk '{print NF}')" = "1" ] || fail "the new commit has a parent; it should have none."
[ "$(git rev-parse "$COMMIT^{tree}")" = "$TREE" ] || fail "the new commit's tree is not HEAD's tree."
git branch "$BRANCH" "$COMMIT"

echo
echo "make-public-commit: made branch $BRANCH at $COMMIT"
echo "  one commit, no parents, the tree of $(git rev-parse --short HEAD) ($CURRENT)"
echo "  author and committer: $NAME <$EMAIL>"
echo
echo "Nothing has been pushed. Check it first:"
echo
echo "  git log --format=fuller $BRANCH"
echo "  git diff --stat HEAD $BRANCH        # prints nothing: the trees are the same"
echo
echo "Then, to make it main on GitHub and remove everything else, run these yourself."
echo "Turn off branch protection on main first if it is on, and turn it back on after."
echo
echo "  git push --force $REMOTE $BRANCH:main"

if git ls-remote --exit-code "$REMOTE" >/dev/null 2>&1; then
  { git ls-remote --heads "$REMOTE" | awk '{print $2}' | sed 's#^refs/heads/##' | grep -vx 'main' || true; } | sort | while read -r b; do
    printf '  git push %s --delete %q\n' "$REMOTE" "$b"
  done
  { git ls-remote --tags "$REMOTE" | awk '{print $2}' | grep -v '\^{}$' || true; } | sed 's#^refs/tags/##' | sort | while read -r t; do
    printf '  git push %s --delete refs/tags/%q\n' "$REMOTE" "$t"
  done
else
  echo "  # could not list $REMOTE's branches; list them with: git ls-remote --heads $REMOTE"
  echo "  # and delete each one but main with: git push $REMOTE --delete <branch>"
fi

cat <<EOF

Then, on this machine:

  git fetch --prune $REMOTE
  git checkout main && git reset --hard $REMOTE/main    # discards local main's old history
  git branch -D $BRANCH

Then, on GitHub:

  # The old "Refresh community stats" workflow runs (four of them) keep
  # their logs after the history is gone. List them and delete each one:
  gh run list -R jonajinga/GuerillaType --limit 200 --json databaseId,displayTitle,workflowName \
    --jq '.[] | select((.workflowName + " " + .displayTitle) | test("community stats"; "i")) | .databaseId'
  gh run delete <id> -R jonajinga/GuerillaType      # once for each id listed

What a push cannot remove: GitHub keeps every pull request's commits under
refs/pull/*, and forks and cached views keep what they hold. Old commits stay
reachable by their address until GitHub Support purges them. Once the push
and the deletions are done, ask GitHub Support to remove the cached commits
and pull request refs of jonajinga/GuerillaType.
EOF
