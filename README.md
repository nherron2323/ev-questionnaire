# Site intake forms

Self-contained questionnaires hosted on GitHub Pages and embedded on the company website in an iframe. Each form lives in its own folder.

| Folder | Form | Live URL | Embed code |
|---|---|---|---|
| `ev/` | Homeowner EV charger questionnaire | `https://nherron2323.github.io/ev-questionnaire/ev/` | `embed/ev.html` |
| `generator/` | Generator sizing questionnaire | `https://nherron2323.github.io/ev-questionnaire/generator/` | `embed/generator.html` |
| `site-visit/` | ElectricAce Site Visit worksheet (crew tool: residential, generator, EV, heat pump) | `https://nherron2323.github.io/ev-questionnaire/site-visit/` | `embed/site-visit.html` (link button) |
| `generator-spotter/` | Generator Spotter: drive-by LEFT/RIGHT (or ODD/EVEN) tap app that maps standby generators for mailers (internal tool, not embedded) | `https://nherron2323.github.io/ev-questionnaire/generator-spotter/` | `embed/generator-spotter.html` (link button) |
| `staffwiki/` | Staff Wiki: password-protected staff menu (installation worksheet, generator sizer, EV load calc, NEC reference, troubleshooting guides, time off request) | `https://nherron2323.github.io/ev-questionnaire/staffwiki/` | `embed/staffwiki.html` (on electricace.com/staffwiki) |
| `charge/` | Forwards to the evcsPLUS charger locator at go.evcsplus.com | `https://go.evcsplus.com/` | `embed/charge.html` (on evcsplus.com/ev-charging-locations) |
| `team-roles/` | Who owns what: internal two-page staff questionnaire (who handles each responsibility today, who's best for it), password-protected, emails answers to Nick | `https://nherron2323.github.io/ev-questionnaire/team-roles/` | none (send the link directly) |
| `eklund/` | Generator pricing for Eklund Farm Machinery (wholesale to reseller) and ElectricAce direct sales (equipment only or installed), behind access codes; PDF quote, email to QuoteThis@ | `https://nherron2323.github.io/ev-questionnaire/eklund/` | `embed/eklund.html` (or send the link directly) |

The `site-visit/` folder is the one exception to "one file per form": it's a multi-page tool (`index.html` plus a page per job type and shared `wiz.css` / `*.js` files). It's meant to open in its own tab on a phone rather than inside an iframe, so its embed code is a link button.

The `generator-spotter/` folder is an internal field tool, not a customer form, so its embed file is a link button (it needs its own tab for GPS). Open it on a phone and use Add to Home Screen. It asks who is spotting at the start and tags every pin with that name. Pins stay on the phone until the spotter taps **Submit day**, which adds them to a shared Google Sheet (the master list). The app's Report has a **This phone / Master list** switch; Master shows every spotter's pins on one map with a list by date, filterable by day and spotter. The Sheet side is `generator-spotter/master-sheet-script.gs`; its header has the one-time setup steps. It is deployed from the Google Sheet "Generator Spotter Master" in nah2323@gmail.com's Drive, and its /exec link is set as `MASTER_URL` in `generator-spotter/index.html`. The live team code is set only in the Sheet's script, not in this repo; spotters enter it once per phone.

## Site visit worksheet (`site-visit/`)

Crew tool for site visits. The start page asks what the project is (residential electrical, generator, EV charging, heat pump) and opens that worksheet; customer and address carry across all four.

- **Version:** shown at the bottom of the start page and in every office email ("Worksheet version"). Bump `VERSION` in `site-visit/visit.js` with every change.
- **Sending to the office:** every project sends through Web3Forms (office key in `site-visit/send.js`, Pro plan) to QuoteThis@electricace.com. Each send attaches the complete report as a PDF (styling, site sketch, photos) plus every photo as its own file; photos continue in extra emails if they pass the ~5 MB limit. The PDF is made on the phone with html2pdf.js (EV uses its own jsPDF plan), so sending needs signal.
- **One email instead of several:** when the report and photos won't fit one Web3Forms submission (about 5 MB), "Send to the office" first offers **Send as one email from my mail app**: the phone's share menu opens with the report PDF and every photo attached, addressed by the installer to QuoteThis@ (with a Copy address button). The form still sends the details (no attachments) so the office has the words either way. Choosing **Send as N form emails** keeps the old split behavior. Phones or browsers that can't share files go straight to the form emails.
- **Supplier quote (generator):** the quote list only goes to the supplier through a separate Web3Forms key whose recipient is the supplier. Replies go to QuoteThis@.
- **Single-file copy:** the same worksheet is also built as one self-contained HTML file for pages that can't host a folder.

## Staff Wiki (`staffwiki/`)

The staff menu behind the password, shown on electricace.com/staffwiki through `embed/staffwiki.html`. It replaces the website's own password page, so that page needs no password of its own.

After sign-in the menu offers:

| Menu item | Goes to |
|---|---|
| Installation worksheet | `site-visit/` (new tab) |
| Generator sizer | `generator/` (new tab) |
| EV load calculation | `ev/` (new tab) |
| Deeper tests | `staffwiki/flows-*-more.js` (loaded after each `flows-*.js`): extra flows that keep testing where the first pass used to stop (generator: cranking circuit with voltage-drop tests for RPM sense loss while cranking, hard start, no spark, no fuel signal, alternator, transfer switch, high temp; HVAC: compressor, poor performance / icing, pressure faults, communication board isolation, megger split; electrical: locating a wall fault, finding the appliance, shared / grounded neutral, AFCI). An option target written `flow:step` jumps into another flow; `repoint()` redirects old stopping places. Every result has a **This didn't find the real problem** box: what the tech writes goes on the report and the email subject starts with `[Guide gap]`, so gaps show up in the troubleshooting@ inbox. |
| Manufacturer support | `staffwiki/support.js` (`EA_SUPPORT`, keyed by the brand names in `plates.js`): tech support line, hours, notes and website. Shown at the end of every guided test as a tap-to-call button (with model and serial to have ready) and printed in the report under Repair, parts & work done. |
| Part suggestions | `staffwiki/parts.js`: when a guided test ends on a failed component, the result screen suggests the replacement part (`EA_PARTS`: brand, optional model regex, result ids, part, fit = model / common / spec, note, source) with a one-tap add to the report's part numbers (auto-filled for an exact model match), plus a look-up link built from brand + model + component (`EA_PART_WORDS`). |
| Scan a data plate | `staffwiki/scan.html`: one photo of any plate; `plate-ocr.js` (shared reader: multi-pass OCR, close-up of model/serial lines, look-alike fixes, voting) reads it with every brand rule and `classify()` decides the equipment type (generator, transfer switch, heat pump/A/C, EV charger, panel, water heater, motor/pump, transformer, solar/battery). `EAPlateHandoff()` saves the unit and plate photo to the right troubleshooting page and opens it (electrical: one visit only, fills the equipment line and report). The generator and HVAC pages also flag a plate that belongs on the other page. |
| NEC reference | `staffwiki/nec.html` + `staffwiki/nec-index.js`: search across every 2023 NEC article and the sections we use most (our own field notes, not code text; rows are `[ref, title, search words, note]`), with synonym matching and section-number lookup, plus reference cards (ampacity, grounding, box/conduit fill, GFCI/AFCI, services, EV, generators, HVAC, pools/spas, solar/batteries, voltage drop). Links to NFPA free access (nfpa.org/70) for exact wording. |
| Electrical / Generator / HVAC troubleshooting | `staffwiki/electrical-troubleshooting.html`, `generator-troubleshooting.html`, `hvac-troubleshooting.html` |
| Time off request | `staffwiki/time-off.html`: emails the office through the site-visit Web3Forms key (QuoteThis@ inbox). Change `W3F_KEY` in that file to send elsewhere. |
| Inventory | `staffwiki/inventory.html`: running low / out request with items and quantities, who requested it, where it's for, needed-by, and at least one photo (up to 6, attached as JPGs). Sends through the Web3Forms form "Staff Wiki Inventory Requests" (`INVENTORY_KEY`), which emails only inventory@electricace.com. |
| Vehicle maintenance | `staffwiki/vehicle.html`: service due / problem / damage form; opens Messages with a group text to Nick and Mary, plus single-recipient and copy fallbacks. Numbers are at the top of its script. |
| Task detail | `staffwiki/task.html`: office-only task write-up behind a second password (salted SHA-256 `THASH` in its script, salt `electricace-taskdetail-v1:`). Created by Nick / Mary / Carter, assigned staffer, priority, due time, job and on-site contact, GPS address, details, checklist, material, captioned photos (up to 8). Builds a PDF in the browser; "Save or send" opens the phone's share sheet (Save to Files, Messages), with Download / Open fallbacks. Nothing is sent to a server. The Walter embed needs `web-share` in its iframe `allow` for the share sheet. |
| Eklund pricing | Behind the same office password as Task detail: `staffwiki/task.html` opens an **Office tools** menu (Task detail / Eklund generator pricing). Eklund pricing loads `eklund/` in the page; enter the admin access code there to pick wholesale (EFM) or direct-sale pricing. See **Generator pricing (`eklund/`)** below. |
| Utility service request | `staffwiki/utility.html` (Before the job): questionnaire-style buttons for Central Hudson, NYSEG and National Grid; questions show only for the chosen utility and request type (upgrade, relocate, new, repair, retire, D/R). Prefills from the site-visit `ea-visit` (customer, address, meter #, utility, D/R / Tap-On). Contractor info is remembered (`ea-util-contractor`); the job draft is `ea-util-request` (National Grid SSN/EIN digits never saved). Central Hudson: fills their own fillable PDF (`staffwiki/forms/central-hudson-electrical-data-form.pdf`) with pdf-lib, for NewBusinessDesk@cenhud.com. NYSEG: web form only. "Copy answers and open the NYSEG form" copies the answers and opens their form with the answers in `window.name` (prefix `EA-NYSEG:`); the **Fill NYSEG** bookmarklet (`staffwiki/nyseg-fill.js`, built into a `javascript:` link on the page, with setup steps for computer / iPhone / Android) fills each page by NYSEG's `data-field-reference` names (text boxes, their Clay dropdowns via `aria-controls`, radios). Staff tap it once per page, then Next; the last page has a reCAPTCHA, so staff tick it and press Submit themselves. One-at-a-time Copy buttons and a summary PDF remain. National Grid: fills their official 9-page fillable Request for Electric and Gas Service form (`staffwiki/forms/national-grid-uny-service-request-form.pdf`, 231 fields: customer, contractor, project, new construction, upgrade / relocation, the page 3 site yes/no questions, the page 4 disconnect / reconnect section, demolition page 9). Email goes To CustomerElectricConnectionsUNY@NationalGrid.com (Central Hudson: To NewBusinessDesk@cenhud.com), Cc hello@electricace.com on both (save the PDF, then the mailto opens with To / Cc / subject / body for attaching). Page 4 still needs customer and contractor signatures when doing your own D/R. Optional office copy through Web3Forms. |
| Generator Spotter | `generator-spotter/` (new tab) |

- **Files:** `index.html` (sign-in and menu), `gate.js` (password check, search, embedded mode; every staffwiki page loads it), `wiki.css` (shared look). Reference pages carry `<script src="gate.js" data-gate>` so they send anyone not signed in back to the sign-in page.
- **Password:** `gate.js` holds only a salted SHA-256 hash, never the password. To change it, run this in any browser console and paste the result into `HASH` in `staffwiki/gate.js`:
  `crypto.subtle.digest('SHA-256',new TextEncoder().encode('electricace-staffwiki-v1:'+'NEWPASSWORD')).then(b=>console.log([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')))`
  Changing it signs everyone out.
- **What it protects:** the password keeps the menu and the staffwiki pages away from casual visitors. It isn't real security: the tools' URLs still open for anyone who has them, the page source is public in this repo, and a short password can be guessed from its hash. Keep anything confidential out of these pages, and use a longer passphrase if that matters.
- **Step-by-step tests (troubleshooting pages):** symptoms are grouped (tap a group, then a symptom); "Something else" lets the tech type a symptom and start a general test. Each guide section has a **Start step-by-step test** button. The test asks for the job, walks through steps, logs each result with readings, notes and photos (it asks for a photo at each step and warns once if skipped), and saves progress on the phone so a refresh can resume. At the finding the tech adds work done, status and a final photo, then **Submit PDF of this visit to the office** emails a PDF with every photo to troubleshooting@electricace.com.
  - Job details have a **Find by GPS** button (reuses `site-visit/gps.js`); the GPS point goes on the report.
  - Generator and HVAC tests (`data-intake` on the page's `<body>`) start with three equipment photos: data plate and equipment are required, the visible problem is optional. They go in an Equipment section at the top of the report.
  - **Page layout (generator and HVAC):** 1. Your unit (data plate, equipment and problem photos; the plate is read for brand/series/model), 2. Error code lookup (follows the unit's brand and series), 3. symptoms and guides. The unit is kept on the phone per page (`ea-unit-<page>` in localStorage) and every test started on that page reuses its photos and unit, skipping the photo screen when the required photos are there. **New unit** clears it; sending a report clears it too.
  - **Data plate reading** (generator and HVAC): when the data plate photo is added, the phone reads its text (Tesseract.js, loaded from jsDelivr, needs signal), recognizes brand, series and model with the rules in `staffwiki/plates.js`, and fills in the unit (the tech can correct it or pick the brand by hand). Steps then show brand-specific notes (`notes` in `plates.js`, keyed `test.step`) and the brand's error codes that point to the current test. The unit goes on the report.
  - **Component tests (HVAC):** `flows-hvac.js` also has tests reached from error codes: outdoor fan (`ofan`), indoor fan (`ifan`), temperature sensor (`sensor`), overcurrent/voltage/power module (`ipm`), pressure/charge (`press`), reversing valve (`valve4`) and board/memory (`board`). Every HVAC code in `codes-hvac.js` points to one of these or to comms/drain/thermostat/normal-operation, except test-mode and recovery-mode codes. A test started from a code shows "Chasing <brand> code <x>" on every step and puts the code on the report.
  - **Error code lookup** (generator and HVAC pages): brand + code search, with a link to start the matching step-by-step test. Data: `codes-generator.js` (Generac, Briggs & Stratton incl. older FC_# units, GE by Briggs, Kohler, Cummins) and `codes-hvac.js` (Mitsubishi, Fujitsu, Cooper & Hunter, Bosch, Tosot); each row is `[brand, series, code, name, what to check, test id]` and each brand lists its source. UI: `codes.js`. Codes vary by controller/series, so the source manual has the final word.
  - Engine: `staffwiki/trouble.js`. Tests: `flows-electrical.js`, `flows-generator.js`, `flows-hvac.js` (format explained at the top of `flows-electrical.js`).
  - Email: `TROUBLE_KEY` in `trouble.js` is the Web3Forms form "Staff Wiki Troubleshooting Reports", which sends only to troubleshooting@electricace.com. (If the key is ever blanked, it falls back to the office key with troubleshooting@ as CC.)
- **Staff list:** technician name fields (troubleshooting tests, time off, vehicle maintenance) are a pick list from `STAFF` in `staffwiki/gate.js`, with Other to type a name. The site-visit "Prepared by" lists (`site-visit/index.html`, `site-visit/generator.html`) carry the same names; update both places when staff change.
- **Contacts:** every page footer shows the main number (845.232.2135). Nick's and Mary's direct numbers appear only after sign-in: they're stored encrypted in `gate.js` (`CBLOB`, AES-GCM; key = SHA-256 of `electricace-staffwiki-contacts-v1:` + the staff password, saved at sign-in as `ea-staffwiki-k`). Pages use `EA.contacts()` and `<span data-c="nick">`. To change the numbers or the password, re-encrypt `CBLOB` with the new values (the password change must update `HASH` and `CBLOB` together).
- **Editing content:** each reference topic is a `<details>` block; copy one to add a topic. The search box finds any text inside them.

## Team roles questionnaire (`team-roles/`)

Internal questionnaire Nick sends to staff (Mary, Luke, Rich). Page 1: who handles each business responsibility today. Page 2: who is best for it, with VA, Job coordinator and New hire as options. One file, no embed.

- **Password:** salted SHA-256 `HASH` in the script (salt `electricace-teamroles-v1:`). Same caveat as the Staff Wiki: it keeps casual visitors out, nothing more. To change it, hash `'electricace-teamroles-v1:'+'NEWPASSWORD'` the same way as the Staff Wiki command and paste it into `HASH`.
- **Sending:** "Send to Nick" posts to Web3Forms. Set `ROLES_KEY` to a Web3Forms key registered to nick@electricace.com so answers go only to Nick. While it's blank, it uses the office key (QuoteThis@) with nick@ as CC.
- **Save or share PDF:** on page 2 (once every row is answered) and on the sent screen. Builds a two-page letter PDF of their answers in the browser with jsPDF (cdnjs 2.5.1, needs signal), checked boxes ticked, name, date and notes filled in. Phones open the share menu; computers download it.
- **Email format:** a readable list (`NN. Responsibility: today | best fit`), any notes, then a `DATA {...}` line with the raw answers as JSON so responses can be compared.
- **Responsibilities:** edit the `G` array. Answers are keyed by position (`r0`, `r1`, …), so add new rows at the end of a group only after everyone has sent, or saved drafts will shift.

## Generator pricing (`eklund/`)

Single-file price questionnaire. It opens to an access code box; each code decrypts only its own price data, which is stored in the page encrypted (PBKDF2-SHA256, 250,000 rounds, + AES-256-GCM). Codes are not stored in the page or this repo, and they are not case-sensitive.

- **Codes:** one wholesale code per reseller (it fills in the company name and email; today only Eklund Farm Machinery) and one admin code for office staff that offers every wholesaler plus "Client buying direct from ElectricAce". There is no client-only code. The Admin tools (Task detail) password also works as an admin code here; that admin block leaves the Eklund email blank, so type it on wholesale quotes.
- **Price source:** Generator Costs Worksheet (rev 8/21/26). Wholesale = SubCon Sell / CC; client equipment only = RetailSell / Retail CC; client installed = Sell / CC or Finance plus 8% tax on equipment cost folded in.
- **Changing prices or codes:** the encrypted blocks (`CREDS` in the script) are rebuilt outside this repo and the file is replaced. Everything else on the page (cable, load modules, commissioning, financing, tax rules) is plain text in the script.
- **Trenching:** "Trenching required?" Yes asks for the trench length (defaults to the cable length): $450 covers the first 50 ft, then $5/ft with the extra footage rounded up to the next 10 ft, plus conduit for the generator cable at $6/ft. Card and financing add 3.5%; on installed sales the 8% equipment tax is folded into the conduit only. "Not sure" adds a site-visit note instead.
- **Quote output:** Download PDF (jsPDF from cdnjs, needs signal) and Email PDF to office. The wholesale track requires an email before either of these.
- **Sizer:** an optional copy of `generator/` is built into the page (booking form hidden, breakdown shown, **Use this size for pricing** fills in size and switch, **Email to the office** goes to websizing@).
- **Where it runs:** GitHub Pages (the link above), the staff wiki's Office tools, and the website through `embed/eklund.html`. Inside an iframe it reports its height (`ea-form-height`, `ea-form-top`) and opens the email link in the top window.
- **Email PDF to office:** on GitHub Pages, the website and the staff wiki it sends the quote PDF straight to QuoteThis@ through the site-visit Web3Forms office key (`W3F_KEY`), with the wholesaler's email as reply-to. If that fails (no signal) it falls back to the phone's share menu, or saves the PDF and opens an email to QuoteThis@.
- The older encrypted copy (`staffwiki/eklund.enc`) and `tools/encrypt-page.mjs` were removed; `generator/?eklund=1` is no longer used by the pricing page (it has its own sizer copy).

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


### Underground service sketch (residential worksheet)
When the service is underground (existing underground service, a new underground service or OH→UG conversion on the Service step, or an underground feed on the New service step), the worksheet shows the generator worksheet's site sketch (`site-visit/sketch.js`, field type `sketch` in `wiz.js`): house / garage / shed / driveway, utility pole, pad-mount transformer, pedestal, meter, main panel, trenching and obstacles (gas, well, septic). The trench line runs from the pole / transformer / pedestal to the meter, labeled with the trench length. The sketch is described in the answers and drawn in the PDF report.


### Vehicle maintenance
`staffwiki/vehicle.html` emails the report (name, vehicle, mileage, location, what it needs, how soon, details) to vehicles@electricace.com through Web3Forms, with up to 6 optional photos attached as JPGs. It sends with `VEHICLE_KEY`, the Web3Forms form registered to vehicles@electricace.com, so reports go only there (if the key is blanked it falls back to the office key with vehicles@ as CC). "Unsafe to drive" puts UNSAFE TO DRIVE in the subject and shows Nick's and Mary's numbers to call. If sending fails, it offers the phone's email app instead.
