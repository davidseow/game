---
name: publish-pages
description: Publish one game folder from this repo to GitHub Pages, at https://<owner>.github.io/<repo>/<game>/. Use when the user asks to publish, deploy, put online or share a game (or update its live copy) on GitHub Pages.
---

# Publish a game to GitHub Pages

Each game gets its own folder on the `gh-pages` branch, so publishing one game never touches the others. The root of the site is a front page with a card for each game, kept in `site/`.

## Steps

1. **Pick the game.** It is a top-level folder with an `index.html`, e.g. `pocket-dungeon`. If the user didn't say which game, ask.
2. **Check what will ship.** The script publishes the game **as committed at HEAD**, never uncommitted edits. Run `git status --short <game>`. If the folder has uncommitted changes, tell the user that those changes won't be included (per CLAUDE.md, a slice is committed only after UAT passes). Ask whether to publish HEAD anyway or wait.
3. **Confirm before publishing.** Publishing is public and outward-facing. Tell the user the game, the commit (`git log -1 --format='%h %s'`) and the URL, then wait for a yes. A yes covers this one publish only.
4. **Publish:**
   ```bash
   .claude/skills/publish-pages/publish.sh <game>
   ```
   The script copies `HEAD:<game>/` into the `gh-pages` branch (in a temporary worktree), copies `site/` to the root as the front page, commits, pushes, and turns on Pages the first time. It prints the game's URL on the last line.
5. **Wait for the site to build.** Check `gh api repos/<owner>/<repo>/pages/builds/latest -q .status`. When it says `built`, check the page with `curl -s -o /dev/null -w '%{http_code}' <url>` (expect `200`). A first publish can take a minute or two. Wait with the Monitor tool and an until-loop, not with `sleep`.
6. **Report** the URL, the commit that was published, and the status code. Mention anything the user should test on their phone at that URL.

## Things to know

- **Front page:** a new game needs a card in `site/index.html` (icon, name, one short line); the script warns if it is missing. To publish the front page alone, run `publish.sh site`.
- **Paths:** games must use relative paths (`style.css`, not `/style.css`), because they are served from `/<repo>/<game>/`.
- **Shared storage:** all games share one origin (`<owner>.github.io`), so their `localStorage` is shared. Keys must be namespaced per game (e.g. `pocket-dungeon.bestFloor`). Saves made on other hosts (local server, artifacts) don't carry over.
- **Unpublishing:** to remove a game, delete its folder on `gh-pages` and push. Do that only when the user asks.
- **Errors:** if the push or the Pages API call fails, show the error and stop. Don't force-push `gh-pages`.
