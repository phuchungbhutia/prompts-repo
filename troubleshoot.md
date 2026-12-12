# Troubleshooting — GPT Prompt Templates

Every problem hit while building/running GPT Prompt Templates, with cause and the fix that shipped. Read this before debugging — most traps are environment-specific and repeat.

---

## 1. Setup & environment

### 1.1 Hub loads but no prompts appear when opened via file://
- **Problem:** Blank/empty prompt list locally; browser console shows fetch failures for `prompts.json`.
- **Cause:** `index.html` uses `fetch('prompts.json')` and per-prompt fetches, which browsers block from `file://` pages.
- **Fix:** Serve over HTTP (`python -m http.server 8000`) or use the GitHub Pages demo URL.

### 1.2 `python scripts/update_index.py` → `ModuleNotFoundError: No module named 'yaml'`
- **Problem:** The Python indexer crashes importing `yaml`.
- **Cause:** PyYAML was required by `scripts/update_index.py` but never declared.
- **Fix:** Added `requirements.txt` (`PyYAML>=6.0`); run `pip install -r requirements.txt` first. The Node index (`npm run generate`) needs no Python.

## 2. Dependencies

### 2.1 A whole `.venv/` (905 files, absolute `C:\Users\phuch\...` paths) was committed to git
- **Problem:** Fresh clones contain `.venv/Scripts/python.exe`, pip internals, and `pyvenv.cfg` pointing at the author's machine; repo file count dominated by the venv.
- **Cause:** The virtual environment was force-added/committed despite `.venv/` being in `.gitignore`.
- **Fix:** Untracked it with `git rm -r --cached .venv` (2026-12-12) — files stay on the author's disk, git no longer tracks them. `scripts/check_contract.js` now fails CI if any `.venv` file is tracked again.

### 2.2 `npm test` always failed (`echo "Error: no test specified" && exit 1`), breaking the generate workflow
- **Problem:** The `Generate prompts.json` workflow's `Run tests` step failed on every run before generation.
- **Cause:** The default npm placeholder test script was never replaced, while the workflow invoked `npm test`.
- **Fix:** Replaced with a real contract check (`node scripts/check_contract.js`) wired to both `npm test` and `npm run check`; workflow now uses `npm ci` on Node 20 / actions v4.

### 2.3 Unused `express` dependency (and a gitignored lockfile)
- **Problem:** `package.json` depended on express ^5.1.0 although no code imports it; `.gitignore` listed `package-lock.json` while the lockfile was tracked and the bot committed it.
- **Cause:** Scaffold leftover plus contradictory ignore rules.
- **Fix:** Removed the express dependency, regenerated the lockfile with `npm install --package-lock-only`, took `package-lock.json` out of `.gitignore`, and set `private: true` deliberately (this is a site/generator app, not a publishable npm library).

### 2.4 Placeholder `package.json` metadata disagreed with the repo
- **Problem:** Description was raw badge Markdown, `license: ISC` while LICENSE is MIT, author empty.
- **Cause:** npm-init defaults never cleaned up.
- **Fix:** Set a real description, `MIT`, author `phuchungbhutia`, and `engines.node >=18` during the audit.

## 3. Build & typecheck

### 3.1 `prompts/template.md` was indexed as a real prompt (`category: <category-name>`)
- **Problem:** `prompts.json` contained a 228th entry for the blank template.
- **Cause:** The generator walked every `.md` file including the skeleton at `prompts/template.md`.
- **Fix:** Generator now skips `prompts/template.md` explicitly; the contract check asserts no indexed entry points at `template.md`. Re-running it produced 227 prompts.

### 3.2 `prompts.json` ordering churned on every regeneration
- **Problem:** Regenerating locally produced a ~1700-line diff with no content change.
- **Cause:** `fs.readdirSync` order is filesystem/OS dependent.
- **Fix:** Generator now sorts entries by (category, title) before writing, so output is deterministic across machines/CI runners (one-time reorder in the audit commit).

## 4. Runtime

### 4.1 Running the Python indexer overwrote `README.md` wholesale (and contained a hardcoded `C:/Projects/prompts-repo` path)
- **Problem:** `python scripts/update_index.py` replaced the README with the legacy generated format; generated docs told Windows users to `cd C:/Projects/prompts-repo`.
- **Cause:** `update_readme()` unconditionally rewrote `README.md` relative to the CWD, with an author-machine path baked into the generated text.
- **Fix:** `update_index.py` now writes via the repo root, the `C:/Projects/...` tip is replaced with a generic `cd prompts-repo`, and full-README regeneration requires an explicit `--readme` flag (default run only updates `categories.md`).

### 4.2 Folder names ≠ front-matter categories
- **Problem:** 13 folders under `prompts/` but 27 categories in `prompts.json` (e.g. `AITools/` folder vs `AI-Tools` category).
- **Cause:** Both indexers key off front matter, not folder names, by design.
- **Fix:** Documented in README: treat the `category:` line as authoritative when adding prompts; folder placement is organisational only.

## 7. Publishing & repo

### 7.1 Stale badge/workflow references in generated docs
- **Problem:** Shields pointed at a `Update Prompt Indexes` workflow and `update-index.yml` that do not exist (only `generate-prompts.yml` is present).
- **Cause:** README generator text predated the current workflow set.
- **Fix:** This templated README only badges workflows that exist (`lint.yml`, plus the Pages demo); `--readme` legacy mode retains its old text — prefer the templated README.

---
*Last updated 2026-12-12 alongside the githubfixer audit pass. Add an entry whenever a problem costs more than 15 minutes to diagnose.*
