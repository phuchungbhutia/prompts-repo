# GPT Prompt Templates

**A browsable collection of 227 GPT prompt templates organised by category, with automated indexing and a GitHub Pages hub.**

Each prompt is a Markdown file under `prompts/<folder>/` with `title:`, `category:` and `description:` metadata. `generate-prompts-json.js` walks those files and writes `prompts.json`, which the static hub (`index.html`, GitHub Pages) fetches to offer search, category browsing, and a prompt viewer; a GitHub Actions workflow regenerates the index on pushes. A companion Python script (`scripts/update_index.py`) can rebuild `categories.md` (and, only when explicitly asked, the legacy README index) from the same files. Add a prompt by copying `prompts/template.md` into a category folder — the indexes pick it up automatically.

[![Lint](https://github.com/phuchungbhutia/prompts-repo/actions/workflows/lint.yml/badge.svg)](https://github.com/phuchungbhutia/prompts-repo/actions/workflows/lint.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D18-green)](https://nodejs.org/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://phuchungbhutia.github.io/prompts-repo/)
[![Stars](https://img.shields.io/github/stars/phuchungbhutia/prompts-repo?style=social)](https://github.com/phuchungbhutia/prompts-repo/stargazers)

> Live demo (GitHub Pages): <https://phuchungbhutia.github.io/prompts-repo/> — serves `index.html` + `prompts.json` from `main`.
> Repository: <https://github.com/phuchungbhutia/prompts-repo>

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project File Structure](#project-file-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Deployment Workflow](#deployment-workflow)
- [Scripts Reference](#scripts-reference)
- [Git Commit Commands](#git-commit-commands)
- [Tutorials & Use Cases](#tutorials--use-cases)
- [Resources](#resources)
- [GitHub Stats](#github-stats)
- [Contributing](#contributing)
- [License](#license)
- [Contact & Support](#contact--support)
- [Acknowledgments](#acknowledgments)

## Overview

People repeatedly rewrote the same ChatGPT prompts for auditing, business, writing, marketing, and learning tasks. This repo collects those prompts as plain Markdown files with machine-readable metadata so they can be searched and reused from a browser instead of scattered chat histories. The folder on disk is only an organisational aid: the authoritative category is the `category:` front-matter line, which is how 27 categories are indexed from 13 folders. `prompts.json` is a generated file — never hand-edit it; run the generator (locally or via the workflow) after adding/editing prompts.

| Piece | Role |
|---|---|
| `prompts/**/*.md` | The prompts themselves (227 indexed + `template.md` skeleton) |
| `generate-prompts-json.js` | Walks `prompts/`, extracts title/category/description → `prompts.json` (deterministic sort) |
| `index.html` | GitHub Pages hub: fetch `prompts.json`, search/filter, fetch + render a prompt file |
| `scripts/update_index.py` | Python indexer: rebuilds `categories.md` (PyYAML); `--readme` for legacy README regeneration |
| `.github/workflows/generate-prompts.yml` | On pushes to `prompts/**`: `npm ci`, test, regenerate `prompts.json`, commit it back |


## Features

- **Prompt library (`prompts/`)** — 227 indexed prompts across folders such as `audit/`, `Business/`, `Productivity/`, `learning/`; start new ones from `prompts/template.md`.
- **Automated JSON index (`generate-prompts-json.js` → `prompts.json`)** — extracts `title`/`category`/`description` with regex, skips the template file, writes deterministic (category, title) order; files missing metadata are warned about and skipped.
- **GitHub Pages hub (`index.html`)** — fetches `prompts.json`, renders category sections/search results, and loads the selected prompt file into the viewer.
- **CI auto-indexing (`.github/workflows/generate-prompts.yml`)** — pushes touching `prompts/**` or the generator run `npm ci`, the contract test, regeneration, and an auto-commit of `prompts.json`/lockfile.
- **Python category index (`scripts/update_index.py` → `categories.md`)** — YAML-front-matter based grouping for Markdown readers; the legacy full-README mode requires an explicit `--readme` flag so it cannot clobber this README by accident.
- **Contract check (`scripts/check_contract.js`, `npm run check`)** — validates every `prompts.json` entry exists on disk with metadata, the template is excluded, package metadata is sane, the lockfile is not gitignored, and no `.venv` is tracked.

## Tech Stack

| Layer | Technology |
|---|---|
| Prompt index (Node) | Node.js >=18, dependency-free generator (`fs`/`path`); `express` was removed as unused |
| Prompt index (Python) | Python 3 + PyYAML (`scripts/update_index.py`, see `requirements.txt`) |
| Frontend | Static HTML/CSS/JS (`index.html`), GitHub Pages (`.nojekyll`) |
| Automation | GitHub Actions (`generate-prompts.yml`, `lint.yml`) |
| Data | Markdown prompt files with front matter, generated `prompts.json` / `categories.md` |

## Project File Structure

```text
prompts-repo/
├── index.html                  # GitHub Pages hub (fetch prompts.json)
├── prompts.json                # GENERATED index (227 entries) — do not hand-edit
├── generate-prompts-json.js    # prompts/**/*.md -> prompts.json
├── prompts/
│   ├── template.md             # Skeleton for new prompts (not indexed)
│   ├── audit/ Business/ Productivity/ ...  # 13 folders, 227 prompts
├── categories.md               # GENERATED by scripts/update_index.py
├── scripts/
│   ├── update_index.py         # Python indexer (PyYAML, requirements.txt)
│   └── check_contract.js       # npm run check / npm test
├── docs/images/indexing.png
├── package.json                # private app manifest; scripts: check/test/generate
├── package-lock.json           # committed lockfile (npm ci)
├── requirements.txt            # PyYAML for update_index.py only
├── .github/workflows/
│   ├── generate-prompts.yml    # regenerate + commit prompts.json
│   └── lint.yml                # npm ci + npm run check
├── .nojekyll
├── LICENSE  README.md  troubleshoot.md
```

## Prerequisites

- Node.js 18+ (`npm ci` installs the committed lockfile; the generator itself uses only the standard library).
- Python 3 with PyYAML only if you run the optional Python indexer: `pip install -r requirements.txt`.
- A static server or GitHub Pages for `index.html` (it fetches `prompts.json` and prompt files, so `file://` may be blocked).
- Never commit a `node_modules/` or `.venv/` directory — both are gitignored; a committed `.venv` was removed in the 2026-12-12 audit (see troubleshoot.md 2.1).
- See [troubleshoot.md](troubleshoot.md) for known environment traps before opening an issue.

## Quick Start

```console
npm ci
npm run check
npm run generate        # regenerate prompts.json after editing prompts/
python -m http.server 8000   # then open http://localhost:8000/ (optional, for the hub)
```

## Deployment Workflow

1. Add a prompt: copy `prompts/template.md` into a `prompts/<folder>/` (e.g. `prompts/audit/my-prompt.md`), fill `title:`/`category:`/`description:` front matter, and write the prompt body.
2. Regenerate the index locally with `npm run generate` (or just push — the `Generate prompts.json` workflow does it and auto-commits `prompts.json`).
3. Optionally refresh the Markdown index: `pip install -r requirements.txt` then `python scripts/update_index.py` (updates `categories.md` only; `--readme` additionally regenerates the legacy README format).
4. GitHub Pages serves the repo root (`index.html` + `prompts.json`) automatically when enabled on `main` — live at the demo URL above.
5. Before pushing, run `npm run check` (same check as CI `lint.yml`); commit small conventional commits.

## Scripts Reference

| Script / command | Purpose |
|---|---|
| `npm run generate` | `node generate-prompts-json.js` — rebuild `prompts.json` from `prompts/**/*.md` (template excluded, sorted output) |
| `npm run check` | `node --check generate-prompts-json.js && node scripts/check_contract.js` — validate index, metadata, lockfile, no tracked .venv |
| `npm test` | Alias for the contract check (`node scripts/check_contract.js`) — used by the generate workflow |
| `python scripts/update_index.py` | Rebuild `categories.md` from prompts (PyYAML). Add `--readme` only if you explicitly want the legacy full-README regeneration |
| `pip install -r requirements.txt` | Installs PyYAML for the Python indexer (not needed for the Node index/Pages hub) |
| `.github/workflows/generate-prompts.yml` | On push to `prompts/**`: npm ci → npm test → regenerate → auto-commit prompts.json |

## Git Commit Commands

```console
git status
git add -A
git commit -m "feat: describe the change"
git push origin main
git log --oneline -10
```

Convention: Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`), imperative subject, ideally ≤72 characters. Keep commits small and push after each meaningful unit so CI failures are easy to bisect.

## Tutorials & Use Cases

1. **Add a prompt** — copy `prompts/template.md` to `prompts/audit/<name>.md`, set title/category/description, run `npm run generate`, verify with `npm run check`, commit.
2. **Fix a skipped prompt** — if generation warns `missing required metadata`, the file lacks a `title:`/`category:`/`description:` line at line start; add it and regenerate.
3. **Refresh `categories.md`** — `pip install -r requirements.txt && python scripts/update_index.py`; review the diff (it groups by front-matter category, not folder).
4. **Preview the hub locally** — `python -m http.server 8000`, open `/`, search a category, and confirm prompt files load from `prompts.json` entries.

## Resources

- [prompt skeleton](prompts/template.md)
- [GitHub Pages documentation](https://docs.github.com/en/pages)
- [Node.js fs/path API](https://nodejs.org/api/fs.html)
- [Project troubleshooting](troubleshoot.md)
- [Repository issues](https://github.com/phuchungbhutia/prompts-repo/issues)

## GitHub Stats

[![Stars](https://img.shields.io/github/stars/phuchungbhutia/prompts-repo?style=social)](https://github.com/phuchungbhutia/prompts-repo/stargazers)
[![Forks](https://img.shields.io/github/forks/phuchungbhutia/prompts-repo?style=social)](https://github.com/phuchungbhutia/prompts-repo/forks)
[![Issues](https://img.shields.io/github/issues/phuchungbhutia/prompts-repo)](https://github.com/phuchungbhutia/prompts-repo/issues)

Live charts: [commit activity](https://github.com/phuchungbhutia/prompts-repo/graphs/commit-activity) · [contributors](https://github.com/phuchungbhutia/prompts-repo/graphs/contributors) · [pulse](https://github.com/phuchungbhutia/prompts-repo/pulse)

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/short-name`).
2. Follow the style of the surrounding code and keep changes focused; do not hand-edit generated files (lockfiles, generated indexes) — regenerate them with their scripts.
3. Quality gate: run the lint/check command from Quick Start (and the test suite if present) and make sure it passes with zero errors before opening a pull request.
4. Commit with Conventional Commits and push; CI (`lint` workflow) must be green.
5. Issues: check [troubleshoot.md](troubleshoot.md) first, then include your OS, runtime versions, the exact command, and the full error output.
6. Pull requests: small, described changes with before/after evidence for visual output where relevant.

## License

MIT — see [LICENSE](LICENSE). Third-party assets, if any, keep their own licenses noted in the files that use them.

## Contact & Support

- Maintainer: [@phuchungbhutia](https://github.com/phuchungbhutia)
- Bugs and feature requests: [Issues](https://github.com/phuchungbhutia/prompts-repo/issues)
- Questions: open an Issue (Discussions are not enabled on this repository).
- Troubleshooting first: [troubleshoot.md](troubleshoot.md)

## Acknowledgments

- Prompt authors whose templates live under `prompts/` (see `prompts.json` titles).
- Flaticon credit noted in the legacy generated index (`docs/images/indexing.png`).

---
<details>
<summary>README self-assessment (template QA)</summary>

- [x] All required template sections are present in order.
- [x] Commands are copied from the repository manifests/scripts listed in Scripts Reference.
- [x] File tree matches the committed tree at the time of writing; generated/ignored directories are marked.
- [x] Badges resolve: CI badge backs onto `.github/workflows/lint.yml`; license badge backs onto `LICENSE`.
- [x] Assumptions stated: license MIT (2026, phuchungbhutia); visibility PUBLIC; Discussions enabled per `gh repo view` at audit time: false; primary development OS Windows/PowerShell, with portable POSIX commands where the repo supports them.

</details>
