# Homilies

A plain website for reading the homilies in [digi-twin](https://github.com/mjweaver01/digi-twin/tree/master/Homilies): https://mjweaver01.github.io/homilies/

The homilies themselves live in digi-twin. This repo holds only the site, with no packages to install.

- **New homily:** push `YYYY-MM-DD-name.md` to `Homilies/` in digi-twin. The site shows it within about five minutes, with its own page, a line in the list and a pane in the window. A changed homily works the same way.
- **Not ready yet:** `status: draft` in a file's frontmatter keeps it off the site.
- **How it keeps up:** the build turns every homily into a page. When someone opens the site, `app/live.js` asks GitHub for the folder's current files and shows whatever is newer than the build. If GitHub can't be reached, the built pages still work.
- **Build the new ones in:** Actions, Deploy to GitHub Pages, Run workflow. It isn't needed, but built pages open faster and give links a proper preview.
- **Try it here:** `node build.mjs` writes `dist/`, reading a digi-twin folder beside this one (or `HOMILIES_DIR`). `node check.mjs` then compares every page with its file, letter by letter.
- **Link from a homily to something made for it:** add it to `companions` in `site.json`.

| File | What it does |
|---|---|
| `build.mjs` | Writes the pages |
| `app/render.js` | Turns the homilies into pages, in the build and in the browser |
| `app/live.js` | Shows what is newer in digi-twin than the build |
| `app/season.js` | The season of the church year for a date, and its colors |
| `app/window.js` | The rose window |
| `style.css` | How it looks, light and dark |
| `check.mjs` | Proves that no word was lost or changed |
| `fonts/`, `app/marked.js` | IM Fell French Canon, Alegreya and Alegreya Sans (Open Font License); marked (MIT) |
