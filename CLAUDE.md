# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Rishabh Doshi's portfolio at rishabhdoshi.com. Static pages built by Vite with Tailwind CSS v4 into `dist/`, deployed by Cloudflare (Workers Builds runs `npm run build`, Workers static assets serve `dist/`) on push to `main`. `README.md` explains the split in detail; `docs/versions.md` covers the version history. Author commits as `doshi-experiments <311927837+doshi-experiments@users.noreply.github.com>`.

## Never publish PII or sensitive information

Nothing personal or sensitive goes to GitHub, under any circumstances, without Rishabh's direct approval of that specific content. That covers files, commit messages, branch names, pull requests, issues, comments, release notes, screenshots and test fixtures, and it applies even while a repository is private: every repository on this account is public or will be.

- Personal data: names other than Rishabh's public name (household members, pets, friends), email addresses, phone numbers, home addresses, the city or neighbourhood the household lives in, dates of birth, health or care providers.
- Financial data: account or card numbers, balances, real transactions, statements, payees and merchant strings, amounts and dates from real data, which banks or cards are held, anything from bank exports or Actual Budget.
- Secrets and infrastructure: `.env` contents, API keys, tokens, passwords, private hostnames and IP addresses, Tailscale names, Home Assistant entity names and user ids, chat ids.
- Anything copied from a real export, inbox, database or log. A file named "example" or "sample" must be invented, not trimmed from real data.

Commit identity: author and commit only as `doshi-experiments <311927837+doshi-experiments@users.noreply.github.com>`. Run `git config user.email` before the first commit in any checkout, and never put a personal address in a `Co-authored-by` trailer.

Commit messages and pull request text are as public as the code. Describe what changed and why, not the real data that prompted it: no real merchants, amounts, transaction dates, account names or people, even as examples.

Use synthetic fixtures instead. Before every commit and push, check the staged diff, any new untracked files and the message itself for this kind of content. If something looks sensitive, or you are unsure, stop and ask; do not commit it, push it or open a pull request with it. Earlier approval of a different change does not cover this one. Git history is permanent: a leak can only be removed by rewriting history and recreating the repository.

## Commands

```sh
npm ci
npm run dev                        # live preview
npm run build                      # writes dist/ (not committed); npm run preview serves it on :8788
node tools/check-links.mjs         # in dist/: every local reference resolves; archives stay self-contained
node tools/copy-2025-studies.mjs   # regenerate the 2025 copies in public/ from the archive; CI runs it with --check
```

CI builds the site, runs both tools and re-verifies the SHA-256 hashes of every archived `design-system/release.json` under `public/`. Regenerate `package-lock.json` with npm 10 (`npx -y npm@10 install`): CI's `npm ci` rejects an npm 11 lockfile.

## Architecture

- The home page and the first three case studies (`/shipment/`, `/genai/`, `/healthcare/`) are a **split**: Face A is a same-origin iframe of the frozen 2025 Framer archive (`public/versions/2025-framer/`), Face B is the same page re-made in Felt, clipped by `clip-path` from a registered `--split` property. `split.js` runs it: the draggable `role="separator"` knob, the viewport-unit shim for the archive, link rerouting to the top window, and the position saved in `localStorage` under `split-portfolio` (applied before first paint by an inline script). `portfolio.js` runs the Felt face of the home page.
- `/household/` (Case 04, the household apps) is felt only, with no split and no 2025 twin. `household/household.css` and `household.js` hold its own pieces: the sticky chapter bar (`[data-ch]` sections with `data-num` and `data-title`), the contents, the map views and bear switch, the `<dialog>` viewer for the two recordings, and the reduced-motion handling. Its media live in `public/household/` and total about 3 MB; keep them there, not at the root.
- Every live page loads the design system from the committed release tarball (`doshi-experiments-design-system-X.Y.Z.tgz`); upgrade it through the design-system repository's rollout, never by hand. `styles/site.css` is the stylesheet: Tailwind, the shared `tailwind.css`, then `styles/felt.css` in the components layer (`household/page.css` adds `household.css`). `felt.css` styles the Felt faces and reads the shared tokens: `--g0`–`--g2`, `--ink`, `--ink2`, `--sig`, `--sig-grad`, `--on-sig`, `--sig-tint` and `--focus` are `--ds-*` values. Inside the charcoal preview screens `--sig` is the dark-mode red `#E89D9C`.
- The felt faces follow the shared System / Light / Dark appearance: the prepaint script (inlined by the release's Vite plugin) stamps `data-theme` before first paint, and `appearance.js` runs the Appearance choice in every felt footer, saved in the shared `sheet-theme` cookie. Dark rules sit at the end of `felt.css` and `household.css` under `:where([data-theme="dark"])`, repeating the light rule's selector so they keep its specificity; a new light-only colour needs a dark twin there.
- `/versions/` is the version timeline, with the shared site header. Each `public/versions/<release>/` is a frozen archive with its own snapshot.

## Invariants that are easy to break

- Never edit archive files under `public/versions/` or any `design-system/` snapshot by hand; CI checks the hashes and `check-links` checks archive links.
- `public/shipment/2025/`, `public/genai/2025/`, `public/healthcare/2025/` and `public/2025/` (About, Wells Fargo, Rural ANM) are generated copies of archived 2025 pages with their wordmark, Work and next-study links pointing at this site and a footer note that AI rebuilt them. Every link from the live pages into a 2025 page goes to them, never to the archive; the split's `data-then-map` lists them too. Never edit them by hand; rerun `tools/copy-2025-studies.mjs` after any archive edit.
- Only `dist/` deploys, so repository files such as `README.md` and this file stay private. Anything a page needs unprocessed goes in `public/`; `public/.assetsignore` keeps the archives' notes out.
- The shared Tailwind theme owns some class names, such as `fibre`, `raised`, `pressed`, `stitched` and `signal`. The felt texture class is `wool` for that reason; don't name a portfolio class after a Tailwind or shared utility.
- The 2025 face keeps its own coral `#FF5E7C`; only the Felt face follows the design system's signal.
- Focus rings use `--focus` (`#A22826` in light, at least 3:1 on oat; `#E89D9C` in dark), never the bright signal.
- Site-owned content opens in the same tab. Only external profiles open new tabs, and say so.
- How each side was made: the 2025 side is a replica AI rebuilt from a site Rishabh designed by hand in Framer; the felt side is UI that AI generated from the design system, without each element specified, over words and work carried over from the hand-made site. "Without AI / With AI" names who designed each side. Copy must not claim the 2025 side was built by hand or that AI wrote the case studies.
- Copy follows the design system's `docs/identity.md`. Every claim on the first three case studies must trace to the 2025 originals; every number on `/household/` traces to those apps' READMEs, change logs or databases (counts only, never amounts or real records). Never invent clients, outcomes or numbers.
- `/household/` names the two dogs and shows the house's floor plan with Rishabh's approval. Any new personal detail there needs his approval again. The people in its chat and recordings are invented; keep them that way.
