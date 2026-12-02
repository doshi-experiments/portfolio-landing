# Earlier versions of this page

The version history lives at `/versions/` (`versions/index.html`, with `timeline.css` and `timeline.js`); until October 2026 it was the landing page. The archives live in `public/versions/`, which the build copies byte for byte, and are served at `/versions/<slug>/`. Each stop is an archived copy of the page as it was, served from `versions/<slug>/` and shown as a live scale model inside the frame; the viewer opens the same copy at full size. Archives are frozen: the only edits allowed are the ones listed here.

| Stop | Directory | Source | Edits |
| --- | --- | --- | --- |
| 2025 | `versions/2025-framer/` | branch `recreate/framer-portfolio` at `ae6dfb2` (deployable files only, not its `design-system/`, docs or repo metadata) | every root-absolute path prefixed with `/versions/2025-framer`; no archive bar (removed October 2026); every page's header sits on the home page's margins (32px, 64px from 810px, and from 1200px 10% of the window but at least 128px; November 2026), and so do the home page and the three case studies' bodies; the home page has a 48px hero gap and an unbounded headline; the shipment study's walkthrough screens are larger than Framer's, and those eleven screens (`shipment-25` to `-35`) are the 2048px Framer renditions. Added in November 2026 on the shipment study: Project Duration renamed Timeline and given as ~16 weeks (2020), section links underlined in the accent that go black with the arrow turning down on hover, the two headline numbers side by side, a wider hero gap, the hero screens rebuilt as Framer's flat stack (parallel planes at rotateX(-30deg) rotateY(40deg) under perspective(5000px)) that hangs over the black band and turns out of a flat, face-on pile on arrival, and a red chapter rail that fills as the reader scrolls (`case-studies.js`) |
| August 2026 | `versions/2026-08-blueprint/` | `12b0583:index.html` (1 August 2026, self-contained) | the archive bar; `noindex` |
| September 2026 | `versions/2026-09-astro/` | branch `art-direction-system` at `f72d109`, never deployed; `swiss-1280.webp` and `swiss-390.webp` are screenshots of its build | none (screenshots only) |
| October 2026 | `versions/2026-10-blue/` | `ddaa35a` (4 October 2026): `index.html`, `portfolio.css` and its own `design-system/` 0.5.0 snapshot | six root-absolute paths prefixed with `/versions/2026-10-blue`; the archive bar; `noindex`; the fixed header moved below the bar |

Archive rules:

- Paths are prefixed, never relativised, so a copy keeps working wherever a page sits in it. `tools/check-links.mjs` fails if a file under `versions/<slug>/` points outside `/versions/<slug>/` (except the bar's link home or to `/versions/`), or if any local reference is missing. CI runs it.
- The archive bar is a sticky strip at the top of each archived page except the 2025 ones, which show as the site itself. The others link to their stop in the version history (`/versions/#t1`, `/versions/#t3`). A one-line script hides it when the page is framed, so neither the miniature nor the viewer shows it.
- Archived `design-system/` snapshots are byte-identical to their source commit; CI checks every `**/design-system/release.json` under `public/`.
- The Framer archive ships its own fonts (Playfair Display, Poppins, Amiko). The identity's one-font rule (Host Grotesk since 0.6.0) applies to the live site; an archive keeps whatever it shipped with.
- The 2025 case-study pages stay indexable, and `/household/` has no archived original. The live site links to copies of them at `/<study>/2025/`, and of About, Wells Fargo and Rural ANM at `/2025/<page>/`, made by `tools/copy-2025-studies.mjs`, which changes only the wordmark, Work and next-study links and adds a footer note that the copy is AI's rebuild of the Framer original. After editing an archived study, rerun it; CI fails when a copy is stale. The two archived landing pages are `noindex` since they duplicate `/`.

## Adding a stop

1. Copy the deployable files of the version into `public/versions/<yyyy-mm-slug>/`. For a commit: `git archive <sha> <files> | tar -x -C public/versions/<slug>`. Keep any `design-system/` snapshot untouched.
2. Prefix root-absolute references (`href="/`, `src="/`, `data-screen="/`, `url("/`, `from '/`, `path: '/`) with `/versions/<slug>`, skipping `//`, `#…` and anything with a scheme.
3. Insert, after `<meta charset>`, `<script>if(self!==top)document.documentElement.dataset.framed=''</script><style>[data-framed] .archive-bar{display:none}</style>`, and as the first child of `<body>` the archive bar (copy it from an existing archive, change the date and the `/versions/#t…` link).
4. Add a `.panel.stop` section to `versions/index.html` with `data-stop` (the heading), `data-src` (the archive URL, or `data-kind="image"` with `data-src`/`data-src-narrow` for a screenshot), the caption and the "Open the … version" link; add a tick label and a `.beat` in the runway, and raise the slider's `max`.
5. Run `node tools/check-links.mjs`, then preview at 320, 390, 768 and 1440 in both appearances and with reduced motion.

Screenshots for a version that cannot be served: serve its build locally, then
`playwright screenshot --browser chromium --viewport-size=1280,1800 --wait-for-timeout=4000 <url> shot.png` (and `390,1600`), and `cwebp -q 82 shot.png -o public/versions/<slug>/<name>.webp`.
