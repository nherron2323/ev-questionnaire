# Site intake forms

Self-contained questionnaires hosted on GitHub Pages and embedded on the company website in an iframe. Each form lives in its own folder.

| Folder | Form | Live URL | Embed code |
|---|---|---|---|
| `ev/` | Homeowner EV charger questionnaire | `https://nherron2323.github.io/ev-questionnaire/ev/` | `embed/ev.html` |
| `generator/` | Generator sizing questionnaire | `https://nherron2323.github.io/ev-questionnaire/generator/` | `embed/generator.html` |
| `site-visit/` | ElectricAce Site Visit worksheet (crew tool: residential, generator, EV, heat pump) | `https://nherron2323.github.io/ev-questionnaire/site-visit/` | `embed/site-visit.html` (link button) |
| `generator-spotter/` | Generator Spotter: drive-by LEFT/RIGHT (or ODD/EVEN) tap app that maps standby generators for mailers (internal tool, not embedded) | `https://nherron2323.github.io/ev-questionnaire/generator-spotter/` | `embed/generator-spotter.html` (link button) |
| `charge/` | evcsPLUS EV charger locator (drivers): nearest chargers by GPS, pick a charger, start a Bobacharge session; QR codes go straight to one charger | `https://nherron2323.github.io/ev-questionnaire/charge/` | `embed/charge.html` (on evcsplus.com/ev-charging-locations) |

The `site-visit/` folder is the one exception to "one file per form": it's a multi-page tool (`index.html` plus a page per job type and shared `wiz.css` / `*.js` files). It's meant to open in its own tab on a phone rather than inside an iframe, so its embed code is a link button.

The `generator-spotter/` folder is an internal field tool, not a customer form, so its embed file is a link button (it needs its own tab for GPS). Open it on a phone and use Add to Home Screen. It asks who is spotting at the start and tags every pin with that name. Pins stay on the phone until the spotter taps **Submit day**, which adds them to a shared Google Sheet (the master list). The app's Report has a **This phone / Master list** switch; Master shows every spotter's pins on one map with a list by date, filterable by day and spotter. The Sheet side is `generator-spotter/master-sheet-script.gs`; its header has the one-time setup steps. It is deployed from the Google Sheet "Generator Spotter Master" in nah2323@gmail.com's Drive, and its /exec link is set as `MASTER_URL` in `generator-spotter/index.html`. The live team code is set only in the Sheet's script, not in this repo; spotters enter it once per phone.

## Site visit worksheet (`site-visit/`)

Crew tool for site visits. The start page asks what the project is (residential electrical, generator, EV charging, heat pump) and opens that worksheet; customer and address carry across all four.

- **Version:** shown at the bottom of the start page and in every office email ("Worksheet version"). Bump `VERSION` in `site-visit/visit.js` with every change.
- **Sending to the office:** every project sends through Web3Forms (office key in `site-visit/send.js`, Pro plan) to QuoteThis@electricace.com. Each send attaches the complete report as a PDF (styling, site sketch, photos) plus every photo as its own file; photos continue in extra emails if they pass the ~5 MB limit. The PDF is made on the phone with html2pdf.js (EV uses its own jsPDF plan), so sending needs signal.
- **Supplier quote (generator):** the quote list only goes to the supplier through a separate Web3Forms key whose recipient is the supplier. Replies go to QuoteThis@.
- **Single-file copy:** the same worksheet is also built as one self-contained HTML file for pages that can't host a folder.

## Charger locator (`charge/`)

Driver-facing page in evcsPLUS branding, embedded on `https://evcsplus.com/ev-charging-locations` with `embed/charge.html`.

- **Adding a site or charger:** edit `charge/locations.json`. Each site has a name, address, `lat`/`lon` (right-click the spot in Google Maps to copy them), price, hours and a list of chargers. Each charger needs its Bobacharge serial number (`sn`, e.g. `BOA1261010000210`) and the label printed on the unit (`Charger 1`). `hidden: true` keeps a site off the public list while its QR codes keep working. `status: "coming-soon"` lists a site under **Coming soon** with no start button; add the chargers' serials and remove the status when it opens.
- **How drivers get there:** the list sorts by distance once they tap **Use my location** (or search by town). They pick a location, then the charger number, and the Bobacharge payment page for that charger opens inside the evcsPLUS page, with an "open directly" link as a backup.
- **QR codes:** each charger's code opens `https://evcsplus.com/ev-charging-locations?c=<serial>`, which skips straight to that charger. Print labels from `charge/qr.html` (two per row on letter paper, or download one code as SVG). Because the codes point at evcsplus.com, swapping a unit only means changing its serial in `locations.json`; the printed code stays valid.
- **Short charger links:** every charger has a number (`code`: EVC001, EVC002…) printed under its QR code. `evcsplus.com/evc001` opens that charger once the website has a page named `evc001` with the same `embed/charge.html` code on it (the code reads the charger number from the page name). Older links (`?c=<serial>`, `?c=RB-1`) keep working. The label printer uses short links by default; switch it to long links for chargers whose short page isn't up yet.
- **Scan tracking (market study):** every page load that comes from a charger QR code (`?c=`) or a shared site link adds a row to a Google Sheet: site, unit, time, phone type, and whether it is that phone's first visit. Coming soon pages also ask "Would you charge here?" and take an email or phone for a notify-me list, saved to the same Sheet. The Sheet side is `charge/scan-tracker-script.gs` (setup steps in its header); its /exec link goes in `CONFIG.trackUrl` at the top of `charge/index.html`. Live Sheet: "evcsPLUS QR Scans" in nah2323@gmail.com's Drive, written by the standalone Apps Script project "evcsPLUS QR Scan Tracker" (script.google.com). Display chargers at Coming soon sites use a short `code` (e.g. `RB-1`) in place of a serial.
- **Suggest a charger location:** a form at the bottom of the list (or open it directly with `?suggest=1`, e.g. on a flyer) for drivers to suggest spots and for business owners to ask about hosting. Entries go to the Suggestions tab of the same Sheet; business owners must leave a name and email or phone. Until the Sheet is connected, form entries open the visitor's email app addressed to nick@evcsplus.com.
- **Bobacharge link:** set once at the top of `charge/index.html` (`chargerUrl: 'https://web.bobacharge.com/?sn={sn}'`). `startMode: 'redirect'` sends drivers straight to Bobacharge instead of showing it inside the page.

## How it works

- Each folder holds one `index.html` (the whole form in one file).
- GitHub Pages serves each folder at `https://nherron2323.github.io/ev-questionnaire/<folder>/`.
- The website shows a form with the iframe code in that form's `embed/<folder>.html` file. Inside an iframe, the form hides its own logo bar and footer and reports its height and where to scroll, so the frame fits it and each new step starts at the top.
- Every page carries a `noindex` tag so search engines leave these URLs out. The root `index.html` is a blank page.

**Making changes:** edit a form's `index.html` and commit. GitHub Pages republishes in about a minute and the website shows the change. Nothing needs to change on the website.

**Adding a form:** create a new folder with its `index.html` (keep the `noindex` tag) and embed it with a copy of an `embed/` file pointing at the new folder. The form needs the same embedded-mode code (hide logo bar and footer, post `ea-form-height`, `ea-form-top` and `ea-form-scroll` messages).

## Notes

- The Web3Forms access key in the forms is meant to be public: it can only send to the inbox registered with it. It can also be restricted to your domains in the Web3Forms dashboard.
