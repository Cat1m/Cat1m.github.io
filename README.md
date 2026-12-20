# Le Minh Chien: CV site

Static CV and portfolio at https://cat1m.github.io, built with Astro 7. All content comes from one file, `src/data/resume.json` (JSON Resume schema). It feeds the home page, the printable `/cv`, `/cv.md`, `/resume.json` and `/llms.txt`.

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # builds, then checks the generated HTML and endpoints
npm run cv:pdf   # writes dist-pdf/Le_Minh_Chien_Flutter_CV.pdf
```

Edit `src/data/resume.json` to change the CV. Projects with `"x-status": "planned"` stay hidden; `building` shows "In progress" without links; `shipped` shows in full. The build fails if a `[X]`-style placeholder is left in the data.

The previous Flutter Web version is kept at the git tag `flutter-v1`.
