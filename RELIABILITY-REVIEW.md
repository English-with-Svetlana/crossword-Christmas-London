# Candidate review — Christmas Crossword London

Release: `76507b9253173762`. Candidate: `candidate/` inside this project. Published `docs/` remains exactly at baseline `373f7e832b4987df1833ecf74d791c205bbd5b5d`.

Preview: http://localhost:8000/candidate/
Iframe fixture: http://localhost:8000/tests/candidate-iframe.html
The server is running on port 8000. Restart with `python3 -m http.server 8000` from this directory if needed.

## Changes and verification

Only the approved startup recovery, immutable assets/retention, safe updates and compatibility repairs were made. Square composition, transparency, educational content and input logic remain intact. Classic generated gameplay script removes only module export keywords; source remains importable by tests. No libraries, new external services or service worker.

Independent inline watchdog precedes stylesheet loading. After eight seconds, failed/stalled startup displays a Retry control; errors also reveal recovery. Retry starts a fresh document, avoiding duplicate handlers and partial initialization. Successful startup hides recovery. No normal loading overlay. Candidate runtime initializes once, and gameplay has a separate document guard.

Release metadata checks start 60 seconds after readiness, then every five minutes while visible, with a five-second XHR timeout. Failures schedule another check. Any focus, pointer, keyboard, input or paste interaction permanently disables automatic reload for that document, including after restart or completion. Checks do not modify game state. At most one automatic reload per tab session is permitted; blocked sessionStorage disables automatic reload. No persistent saved games. Refresh still clears progress. A visible but completely untouched game may reload to a new release using a cache-busting entry query.

14 tests pass. Original content/intersection/secret tests remain. Added simulated startup failure/stall/Retry, duplicate runtime/gameplay evaluation, temporary manifest failures, active-game reload protection, storage failure and loop prevention, fallback sizing and restart tests. Native-dialog confirmation/cancellation tests remain. HTTP 200 checks cover preview, iframe and JSON; all immutable bytes were checked over HTTP. Exact historical files were checked against Git. No tracked docs changes.

Ten measured paired DOM-harness runs after warmup: original/candidate median initialization 0.220/0.248 ms; 100 normal input events 2.140/2.097 ms. The candidate timing includes runtime setup. This excludes real CSS layout, browser loading and rendering; no browser improvement/regression claim. Both entries have two external startup resources; updates add only delayed metadata requests.

One browser attempt returned a host-session reset before execution. No reconnect was attempted. Actual rendered Chrome/Edge/Firefox/Safari, touch keyboard, viewport/iframe sizing, real network stalls, browser cached-page reload and Genially acceptance remain manual checks. Existing `tests/candidate-iframe.html` supplies large and 360px square placements. No Genially URL was provided.

## Historical dependencies and retention

Legacy `style.css` and `game.js` are preserved byte-for-byte at their existing paths, with the baseline index held in Git. Three actual historical Git releases have exact dependencies archived under distinct immutable asset filenames; mappings are in `candidate/retention.json`. Multiple CSS versions cannot be served under the single legacy filename. Old cached HTML still requesting mutable query URLs can receive today's legacy CSS instead of original CSS; this cannot be repaired retroactively without changing old HTML or legacy URL behaviour. Old cached HTML has no checker and cannot discover new releases autonomously.

New assets have fingerprinted filenames. Retired assets and retirement timestamps survive subsequent builds; existing published files are copied forward. Policy retains assets indefinitely (therefore at least 30 days), and fails publication preparation on a 200 MiB local obsolete-asset conflict rather than deleting required dependencies. Current obsolete inventory: 21,433 bytes, including a retained intermediate local candidate. No automatic deletion occurs. Inventory currently covers this project only: the global cap is shared across projects, so owner accounting must confirm sufficient global headroom before publication. This task does not scan or modify other projects.

GitHub Pages controls response caching (baseline max-age=600); the project cannot configure arbitrary HTTP response headers through these files. Metadata requests use a cache-busting query. No manual cache clearing is required by the new checker.

## Owner verification and proposed publication

Do not execute the following until manual preview verification and explicit publication approval. Existing remote, branch `main`, main:/docs Pages source, `.nojekyll` and public URL stay unchanged. No GitVerse configuration exists here and none was changed.

From `/Users/lana110/Desktop/AI Games/Christmas-crossword_London`:

```sh
node scripts/prepare-pages.mjs
npm test
cp -R candidate/. docs/
git add .gitignore README.md RELIABILITY-REVIEW.md package.json index.html style.css game.js runtime.js scripts/prepare-pages.mjs scripts/compare-startup.mjs tests/grid.test.js tests/interaction.test.js tests/publication.test.js tests/reliability.test.js tests/iframe-preview.html tests/candidate-iframe.html docs/index.html docs/release.json docs/retention.json docs/assets/game.65f8a5ea1e935093.js docs/assets/game.da45932fef13a497.js docs/assets/game.df4a461d6a2cdaa0.js docs/assets/style.7dbc55728e7a8b64.css docs/assets/style.840e191badbfe045.css docs/assets/style.f6ee8c73bd9c9cf9.css docs/assets/style.f92d0e92a171c765.css
git diff --cached --stat
git diff --cached --check
git commit -m "Add targeted crossword reliability safeguards"
git push origin main
```

The explicit `git add` line is the exact proposed commit list. Do not stage `candidate/`, `.DS_Store`, `PUBLICATION-AUDIT.md`, or `tests/layout-search.py`. Legacy `docs/style.css`, `docs/game.js` and `docs/.nojekyll` are already tracked and unchanged. The candidate folder is a review/build artifact, not an additional publishing root. Rebuilding a changed candidate requires a renewed preview review and an updated file list if asset names change.

Rollback reference: baseline commit `373f7e832b4987df1833ecf74d791c205bbd5b5d`. With owner approval, restore only its `docs/index.html`, leaving all immutable dependencies and legacy bytes in place, then commit/push that entry rollback. Reverting an entire publication commit could delete dependencies needed by cached candidate HTML and must be avoided. Newly opened pages return to baseline; already-open games continue until refresh.

After any approved manual deployment, verify deployed SHA, live release and asset hashes, retained URLs, representative completion, and Genially placement. No commit, push, synchronization or publication has been performed.
