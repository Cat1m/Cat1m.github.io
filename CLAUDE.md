# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static CV/portfolio site for Le Minh Chien, built with Astro 7 and deployed to GitHub Pages (`cat1m.github.io`). It replaced a Flutter Web site; the old code is kept in git under the tag `flutter-v1`.

## Common Commands

```bash
npm install            # Install dependencies
npm run dev            # Dev server
npm run build          # Production build into dist/
npm run preview        # Serve dist/
npm test               # Vitest (builds dist/ first via tests/global-setup.ts)
npm run check          # astro check (types)
npm run cv:pdf         # Build, print /cv to dist-pdf/Le_Minh_Chien_Flutter_CV.pdf, fail if > 2 pages or mobile overflow
```

## Architecture

One data file drives every output.

- `src/data/resume.json` is the only source of content. It follows the JSON Resume schema; projects carry the extension keys `x-status` (`planned` | `building` | `shipped`) and `x-group` (`portfolio` | `open-source`).
- `src/lib/resume/load.ts` `loadResume()` validates against the schema, rejects leftover placeholders such as `[X]`, `[N]`, `[x.x]` (the build fails), then filters projects: `planned` is hidden, `building` shows "In progress" with no URL, `shipped` is shown in full. Every page and endpoint reads through it, so hidden data never leaks.
- `src/components/ResumeDocument.astro` renders the CV (Stanford-style, one column, date column on the left). `/` and `/cv` use it.
- Machine-readable outputs: `/resume.json`, `/cv.md`, `/llms.txt`, `/robots.txt`, JSON-LD on `/`, sitemap.
- Styling is plain CSS: `src/styles/tokens.css`, `global.css`, `print.css` plus scoped `<style>` in components. No Tailwind, no client-side JS.
- Font: Source Serif 4 via the Astro Fonts API (subsets `latin` and `vietnamese`; the name "Lê Minh Chiến" needs the Vietnamese subset).

## Content rules

- Content is English, matching the international CV. The company is written "Hung Duy Group" in English; in Vietnamese notes it is "Hùng Duy".
- Only show what is real. Work that is not done stays `planned`; change it to `building` or `shipped` in `resume.json` when it is true.
- No numbers or claims without a source. Do not add `[X]`-style placeholders; the build rejects them.
- Never write "Expert" in titles or headlines.

## Deployment

`.github/workflows/deploy.yml`: pushes to `main` run `npm ci`, `npm run check`, `npm test`, `npm run build`, then publish `dist/` to the `gh-pages` branch.

## Language

Site content is in English. Notes in `.agent_chien/` are in Vietnamese.
<!-- cs:chien -->
@.agent_chien/GOAL.md
@.agent_chien/HANDOFF.md
<!-- /cs:chien -->
