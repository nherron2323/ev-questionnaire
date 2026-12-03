# Site intake forms

Self-contained questionnaires hosted on GitHub Pages and embedded on the company website in an iframe. Each form lives in its own folder.

| Folder | Form | Live URL | Embed code |
|---|---|---|---|
| `ev/` | Homeowner EV charger questionnaire | `https://nherron2323.github.io/ev-questionnaire/ev/` | `embed/ev.html` |
| `generator/` | Generator sizing questionnaire | `https://nherron2323.github.io/ev-questionnaire/generator/` | `embed/generator.html` |
| `site-visit/` | ElectricAce Site Visit worksheet (crew tool: residential, generator, EV, heat pump) | `https://nherron2323.github.io/ev-questionnaire/site-visit/` | `embed/site-visit.html` (link button) |
| `generator-spotter/` | Generator Spotter: drive-by LEFT/RIGHT (or ODD/EVEN) tap app that maps standby generators for mailers (internal tool, not embedded) | `https://nherron2323.github.io/ev-questionnaire/generator-spotter/` | `embed/generator-spotter.html` (link button) |
| `charge/` | Forwards to the evcsPLUS charger locator at go.evcsplus.com | `https://go.evcsplus.com/` | `embed/charge.html` (on evcsplus.com/ev-charging-locations) |

The `site-visit/` folder is the one exception to "one file per form": it's a multi-page tool (`index.html` plus a page per job type and shared `wiz.css` / `*.js` files). It's meant to open in its own tab on a phone rather than inside an iframe, so its embed code is a link button.

The `generator-spotter/` folder is an internal field tool, not a customer form, so its embed file is a link button (it needs its own tab for GPS). Open it on a phone and use Add to Home Screen. It asks who is spotting at the start and tags every pin with that name. Pins stay on the phone until the spotter taps **Submit day**, which adds them to a shared Google Sheet (the master list). The app's Report has a **This phone / Master list** switch; Master shows every spotter's pins on one map with a list by date, filterable by day and spotter. The Sheet side is `generator-spotter/master-sheet-script.gs`; its header has the one-time setup steps. It is deployed from the Google Sheet "Generator Spotter Master" in nah2323@gmail.com's Drive, and its /exec link is set as `MASTER_URL` in `generator-spotter/index.html`. The live team code is set only in the Sheet's script, not in this repo; spotters enter it once per phone.

## Site visit worksheet (`site-visit/`)

Crew tool for site visits. The start page asks what the project is (residential electrical, generator, EV charging, heat pump) and opens that worksheet; customer and address carry across all four.

- **Version:** shown at the bottom of the start page and in every office email ("Worksheet version"). Bump `VERSION` in `site-visit/visit.js` with every change.
- **Sending to the office:** every project sends through Web3Forms (office key in `site-visit/send.js`, Pro plan) to QuoteThis@electricace.com. Each send attaches the complete report as a PDF (styling, site sketch, photos) plus every photo as its own file; photos continue in extra emails if they pass the ~5 MB limit. The PDF is made on the phone with html2pdf.js (EV uses its own jsPDF plan), so sending needs signal.
- **Supplier quote (generator):** the quote list only goes to the supplier through a separate Web3Forms key whose recipient is the supplier. Replies go to QuoteThis@.
- **Single-file copy:** the same worksheet is also built as one self-contained HTML file for pages that can't host a folder.

## Charger locator (moved)

The evcsPLUS charger locator now lives at **https://go.evcsplus.com** (GitHub repo `nherron2323/evcsplus-charge`, where its README explains editing locations, stickers and tracking). `charge/index.html` and `charge/qr.html` here just forward old links there. `embed/charge.html` is still the code for evcsplus.com/ev-charging-locations; it now loads the locator from go.evcsplus.com.

## How it works

- Each folder holds one `index.html` (the whole form in one file).
- GitHub Pages serves each folder at `https://nherron2323.github.io/ev-questionnaire/<folder>/`.
- The website shows a form with the iframe code in that form's `embed/<folder>.html` file. Inside an iframe, the form hides its own logo bar and footer and reports its height and where to scroll, so the frame fits it and each new step starts at the top.
- Every page carries a `noindex` tag so search engines leave these URLs out. The root `index.html` is a blank page.

**Making changes:** edit a form's `index.html` and commit. GitHub Pages republishes in about a minute and the website shows the change. Nothing needs to change on the website.

**Adding a form:** create a new folder with its `index.html` (keep the `noindex` tag) and embed it with a copy of an `embed/` file pointing at the new folder. The form needs the same embedded-mode code (hide logo bar and footer, post `ea-form-height`, `ea-form-top` and `ea-form-scroll` messages).

## Notes

- The Web3Forms access key in the forms is meant to be public: it can only send to the inbox registered with it. It can also be restricted to your domains in the Web3Forms dashboard.
