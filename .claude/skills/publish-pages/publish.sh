#!/usr/bin/env bash
# Publish one game folder, as committed at HEAD, to the gh-pages branch.
# Also refreshes the front page of the site from site/.
# Usage: publish.sh <game-folder>, or publish.sh site for the front page alone.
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
repo="$(gh api 'repos/{owner}/{repo}' -q .full_name)"
owner="${repo%%/*}"
name="${repo##*/}"
url="https://${owner}.github.io/${name}/"
[ "$game" = site ] || url="$url$game/"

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
if [ "$game" != site ]; then
  rm -rf "${work:?}/$game"
  git archive HEAD "$game" | tar -x -C "$work"
fi
touch "$work/.nojekyll"

# Front page: site/ at HEAD goes to the root. Check its cards against what is published.
rm -rf "${work:?}/icons"
git archive HEAD:site | tar -x -C "$work"
for dir in "$work"/*/; do
  folder="$(basename "$dir")"
  [ -f "$dir/index.html" ] || continue
  grep -q "href=\"./$folder/\"" "$work/index.html" || echo "warning: $folder has no card in site/index.html" >&2
done
for folder in $(sed -n 's:.*href="\./\([a-z0-9-]*\)/".*:\1:p' "$work/index.html"); do
  [ -f "$work/$folder/index.html" ] || { echo "error: site/index.html links to $folder, which is not published" >&2; exit 1; }
done

git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then
  echo "No changes: $game at $sha is already published."
else
  git -C "$work" commit -q -m "publish $game @ $sha

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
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
