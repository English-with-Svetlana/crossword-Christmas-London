# Christmas Crossword London

Approved square transparent crossword. Seven clues, 14 × 13 grid, OFFICE WORKER progressive secret phrase. No production libraries, images, fonts, audio or external quest integration.

Build an isolated review candidate with `node scripts/prepare-pages.mjs`; this never writes `docs/`. Run `npm test`. Serve the project using `python3 -m http.server 8000`, then open http://localhost:8000/candidate/ or http://localhost:8000/tests/candidate-iframe.html . The root HTML is a development template; candidate/ is the complete reliability preview.

Current Chrome, Edge, Firefox and Safari are the intended targets, pending rendered acceptance. Runtime requires ES2015 syntax, Map/Set, CSS Grid/Flexbox, CSS custom properties, XHR and standard input events. Older browsers lacking these essentials are unsupported. Missing cqw/container sizing/min() uses pixel/variable sizing fallbacks; missing or failing showModal uses native confirm. No universal WebView compatibility claim. Native confirmation may be suppressed by a sandbox that disallows modal dialogs; the actual Genially embed must permit confirmation dialogs for fallback restart.

See [RELIABILITY-REVIEW.md](RELIABILITY-REVIEW.md) for verification, historical URL limitations, retention/global budget accounting, exact owner-controlled publication commands and rollback. Do not publish without owner approval.
