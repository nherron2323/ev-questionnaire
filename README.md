# Site intake forms

Self-contained questionnaires hosted on GitHub Pages and embedded on the company website in an iframe. Each form lives in its own folder.

| Folder | Form | Live URL | Embed code |
|---|---|---|---|
| `ev/` | Homeowner EV charger questionnaire | `https://nherron2323.github.io/ev-questionnaire/ev/` | `embed/ev.html` |
| `generator/` | Generator sizing questionnaire | `https://nherron2323.github.io/ev-questionnaire/generator/` | `embed/generator.html` |
| `site-visit/` | ElectricAce Site Visit worksheet (crew tool: residential, generator, EV, heat pump) | `https://nherron2323.github.io/ev-questionnaire/site-visit/` | `embed/site-visit.html` (link button) |
| `generator-spotter/` | Generator Spotter: drive-by LEFT/RIGHT (or ODD/EVEN) tap app that maps standby generators for mailers (internal tool, not embedded) | `https://nherron2323.github.io/ev-questionnaire/generator-spotter/` | `embed/generator-spotter.html` (link button) |

The `site-visit/` folder is the one exception to "one file per form": it's a multi-page tool (`index.html` plus a page per job type and shared `wiz.css` / `*.js` files). It's meant to open in its own tab on a phone rather than inside an iframe, so its embed code is a link button.

The `generator-spotter/` folder is an internal field tool, not a customer form, so its embed file is a link button (it needs its own tab for GPS). Open it on a phone and use Add to Home Screen. It asks who is spotting at the start and tags every pin with that name. Pins stay on the phone until the spotter taps **Submit day**, which adds them to a shared Google Sheet (the master list). The app's Report has a **This phone / Master list** switch; Master shows every spotter's pins on one map with a list by date, filterable by day and spotter. The Sheet side is `generator-spotter/master-sheet-script.gs`; its header has the one-time setup steps. It is deployed from the Google Sheet "Generator Spotter Master" in nah2323@gmail.com's Drive, and its /exec link is set as `MASTER_URL` in `generator-spotter/index.html`. The live team code is set only in the Sheet's script, not in this repo; spotters enter it once per phone.

## How it works

- Each folder holds one `index.html` (the whole form in one file).
- GitHub Pages serves each folder at `https://nherron2323.github.io/ev-questionnaire/<folder>/`.
- The website shows a form with the iframe code in that form's `embed/<folder>.html` file. Inside an iframe, the form hides its own logo bar and footer and reports its height and where to scroll, so the frame fits it and each new step starts at the top.
- Every page carries a `noindex` tag so search engines leave these URLs out. The root `index.html` is a blank page.

**Making changes:** edit a form's `index.html` and commit. GitHub Pages republishes in about a minute and the website shows the change. Nothing needs to change on the website.

**Adding a form:** create a new folder with its `index.html` (keep the `noindex` tag) and embed it with a copy of an `embed/` file pointing at the new folder. The form needs the same embedded-mode code (hide logo bar and footer, post `ea-form-height`, `ea-form-top` and `ea-form-scroll` messages).

## Notes

- The Web3Forms access key in the forms is meant to be public: it can only send to the inbox registered with it. It can also be restricted to your domains in the Web3Forms dashboard.
