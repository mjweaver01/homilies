# Homilies

A plain website for reading the homilies in [digi-twin](https://github.com/mjweaver01/digi-twin/tree/master/Homilies): https://mjweaver01.github.io/homilies/

The homilies themselves live in digi-twin. This repo holds only the site, with no packages to install.

- **New homily:** push `YYYY-MM-DD-name.md` to `Homilies/` in digi-twin. The site shows it within about five minutes, with its own page, a line in the list and a pane in the window. A changed homily works the same way.
- **Not ready yet:** `status: draft` in a file's frontmatter keeps it off the site.
- **How it keeps up:** the build turns every homily into a page. When someone opens the site, `app/live.js` asks GitHub for the folder's current files and brings whatever is newer than the build into the open page, without redrawing the rest. If GitHub can't be reached, the built pages still work.
- **Building the new ones in:** happens by itself, about once an hour, when digi-twin has changed. GitHub stops hourly runs after 60 days without a commit in this repo. To start them again: Actions, Deploy to GitHub Pages, Enable workflow. Until then the pages still keep up by themselves, as above. Run workflow builds at once.
- **The window:** when the site is opened or loaded again, morning comes: the window stands dark, the cross lights, and its light goes out through the rings to the border. Coming back from a homily, the window is still lit. A new homily makes room for itself and lights last. With reduced motion switched on in the system, the window is simply there. The light is a few layers over the glass, at the end of the window's part of `style.css`; `--day` there is how long it takes.
- **How it is built:** as the rose windows of Chartres and Notre-Dame are. Each round light sits centered in its own opening, the stone between two openings is equally wide everywhere, and the gaps between the heads hold small lights of their own. The window works out by itself how many panes each ring takes, so that the pictures stay as large as they can.
- **Whose pane is whose:** each homily's own light stands beside its title in the list and on its page, with the same picture as its pane, and beside the links to it from the homilies before and after. Behind the title of its page the same picture returns, large and out of focus. Pointing at a pane names its homily, and pointing at a title lights its pane.
- **A picture of its own:** the homily's words choose it, the title first: The Towel and the Cup gets a cup. It gets the best one that no other homily has. If its words call for none of those, a picture that its title names is used again, with its glass cut another way; otherwise it gets an unused one that suits its season. A homily keeps its picture: the build reads which one each has from the site as it is online.
- **Choosing the picture yourself:** `icon: anchor` in a file's frontmatter, or a line under `icons` in `site.json` here. The names are in `app/pictures.js`, which also says how to draw a new one.
- **The first letter:** each homily opens with a decorated letter, gold on a winding vine, as in an old book. What grows on the vine belongs to the season: holly at Christmas, lilies at Easter, roses and thorns in Holy Week, grapes in Ordinary Time. How it winds and its colors belong to the homily. It lands on the first paragraph, after the verse at the top, and the real letter stays in the text, so it is still read aloud, found and copied. An opening too short to fill the room beside its letter is set a little larger, and the next paragraph always starts below.
- **The window in the middle:** each homily's page has a church window of its own, before the heading nearest its middle. Its picture stands in the middle light, as in its pane. The land, the sky and the way the glass is cut come from the picture, the hour of the day from the homily's words, and the side lights show what else the homily speaks of most. The shape of the stone and everything that grows is thrown anew for each homily, always the same for the same one. No one's face or figure is drawn in it.
- **Try it here:** `node build.mjs` writes `dist/`, reading a digi-twin folder beside this one (or `HOMILIES_DIR`). `node check.mjs` then compares every page with its file, letter by letter.
- **Link from a homily to something made for it:** add it to `companions` in `site.json`.

| File | What it does |
|---|---|
| `build.mjs` | Writes the pages |
| `app/render.js` | Turns the homilies into pages, in the build and in the browser |
| `app/live.js` | Shows what is newer in digi-twin than the build |
| `app/join.js` | Brings that into the open page, in place |
| `app/season.js` | The season of the church year for a date, and its colors |
| `app/window.js` | The rose window, and each homily's own light |
| `app/pictures.js` | The pictures, the words that call for them, and which homily has which |
| `app/glass.js` | Cuts and colors the glass around a picture |
| `app/scene.js` | The church window in the middle of each homily |
| `app/initial.js` | The decorated first letter of each homily |
| `app/letters.js` | The shapes of those letters |
| `app/label.js` | Names the pane that is pointed at |
| `style.css` | How it looks, light and dark |
| `test/` | Checks for the letters, the windows and the pages that keep up by themselves |
| `check.mjs` | Proves that no word was lost or changed |
| `fonts/`, `app/marked.js` | IM Fell French Canon, Alegreya and Alegreya Sans, and the first letters after Uncial Antiqua (Open Font License); marked (MIT) |
