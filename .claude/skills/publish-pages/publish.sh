#!/usr/bin/env bash
# Publish one game folder, as committed at HEAD, to the gh-pages branch.
# Usage: publish.sh <game-folder>
# Prints the game's GitHub Pages URL on the last line.
set -euo pipefail

game="${1:?usage: publish.sh <game-folder>}"
game="${game%/}"
root="$(git rev-parse --show-toplevel)"
cd "$root"

if ! git cat-file -e "HEAD:$game/index.html" 2>/dev/null; then
  echo "error: $game/index.html is not committed at HEAD" >&2
  exit 1
fi

sha="$(git rev-parse --short HEAD)"
repo="$(gh repo view --json nameWithOwner -q .nameWithOwner)"
owner="${repo%%/*}"
name="${repo##*/}"
url="https://${owner}.github.io/${name}/${game}/"

work="$(mktemp -d)"
cleanup() {
  git worktree remove --force "$work" >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT

# Check out gh-pages in a temporary worktree, or start it as an empty branch.
if git fetch -q origin gh-pages 2>/dev/null; then
  git worktree add -q --detach "$work" FETCH_HEAD
  git -C "$work" checkout -q -B gh-pages
else
  git worktree add -q --detach "$work"
  git -C "$work" checkout -q --orphan gh-pages
  git -C "$work" rm -rq --cached . >/dev/null
  find "$work" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
fi

# Replace this game's folder with the committed version.
rm -rf "${work:?}/$game"
git archive HEAD "$game" | tar -x -C "$work"
touch "$work/.nojekyll"

# Root index: one link per published game, named from its <title>.
{
  cat <<'HTML'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Games</title>
<style>
  body { margin: 0; padding: 32px 16px; background: #111; color: #ddd;
         font-family: ui-monospace, Menlo, Consolas, monospace; }
  h1 { font-size: 20px; }
  a { display: block; padding: 12px 0; color: #ffd34d; font-size: 18px; }
</style>
</head>
<body>
<h1>Games</h1>
HTML
  for dir in "$work"/*/; do
    folder="$(basename "$dir")"
    [ -f "$dir/index.html" ] || continue
    title="$(sed -n 's:.*<title>\(.*\)</title>.*:\1:p' "$dir/index.html" | head -1)"
    echo "<a href=\"./$folder/\">${title:-$folder}</a>"
  done
  echo '</body>'
  echo '</html>'
} > "$work/index.html"

git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then
  echo "No changes: $game at $sha is already published."
else
  git -C "$work" commit -q -m "publish $game @ $sha

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git -C "$work" push -q origin gh-pages
  echo "Pushed $game @ $sha to gh-pages."
fi

# Turn on Pages (serving gh-pages from the root) the first time. GitHub may
# already have turned it on by itself when gh-pages first appeared (HTTP 409).
if ! gh api "repos/$repo/pages" >/dev/null 2>&1; then
  if out="$(gh api -X POST "repos/$repo/pages" -f 'source[branch]=gh-pages' -f 'source[path]=/' 2>&1)"; then
    echo "Turned on GitHub Pages for $repo."
  elif ! grep -q 'already enabled' <<<"$out"; then
    echo "$out" >&2
    exit 1
  fi
fi

echo "$url"
