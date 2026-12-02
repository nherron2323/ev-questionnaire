/**
 * evcsPLUS charger QR scan tracker (market study for display chargers)
 *
 * The charger locator (charge/index.html) sends a row here every time someone opens it from a charger QR code,
 * another row when someone at a Coming soon site asks to be told when it opens, and a row on the Suggestions
 * tab when someone suggests a new charger location (business owners there are hosting leads).
 *
 * Setup (once):
 *  1. Make a new Google Sheet (e.g. "evcsPLUS QR Scans").
 *  2. Extensions → Apps Script. Delete what's there and paste this whole file.
 *  3. Pick the "setup" function in the toolbar and click Run (approve the permission screens).
 *     This makes the Scans, Interest, Suggestions and Summary tabs. (Already set up? Run setup again to add
     any new tab; it leaves your rows alone.)
 *  4. Deploy → New deployment → type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *     Click Deploy and copy the Web app URL (ends in /exec).
 *  5. Put that URL in charge/index.html as CONFIG.trackUrl (top of the script) and commit.
 *
 * After editing this script later: Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy.
 * The URL stays the same.
 *
 * Nobody can read the sheet through this link; it only adds rows. You can add your own columns to the right.
 */

// Leave empty when this script is attached to the Sheet (Extensions → Apps Script).
// For a standalone script (script.google.com), put the Sheet's ID here.
const SHEET_ID = '1etDU_JLWQ4rodEY2RY537bD2gFTN94E-6hGLY388rdY';   // evcsPLUS QR Scans
const ss_ = () => SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();

const TABS = {
  Scans: ['Timestamp', 'Date', 'Time', 'Site ID', 'Site', 'Status', 'Unit', 'QR code', 'Source',
    'Visitor ID', 'First visit', 'Device', 'Language', 'Referrer'],
  Interest: ['Timestamp', 'Date', 'Site ID', 'Site', 'Unit', 'Name', 'Email', 'Phone', 'Vehicle',
    'Would use it', 'Visitor ID'],
  Suggestions: ['Timestamp', 'Date', 'From', 'Place', 'Address or town', 'Latitude', 'Longitude',
    'How often', 'Name', 'Email', 'Phone', 'Vehicle', 'Notes', 'Visitor ID', 'Follow-up']
};

function setup() {
  const ss = ss_();
  ss.setSpreadsheetTimeZone('America/New_York');
  ss.setSpreadsheetLocale('en_US');
  Object.keys(TABS).forEach(tab_);
  removeTestRows_();
  summary_();
}

// Rows sent as a connection test (Source = "test") are cleared each time setup runs.
function removeTestRows_() {
  const sh = tab_('Scans');
  const vals = sh.getDataRange().getValues();
  const col = TABS.Scans.indexOf('Source');
  for (let r = vals.length - 1; r >= 1; r--) if (vals[r][col] === 'test') sh.deleteRow(r + 1);
}

function tab_(name) {
  const ss = ss_();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(TABS[name]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, TABS[name].length).setFontWeight('bold');
  }
  return sh;
}

// Summary tab: one row per site, live formulas over the Scans and Interest tabs.
function summary_() {
  const ss = ss_();
  let sh = ss.getSheetByName('Summary');
  if (!sh) sh = ss.insertSheet('Summary', 0);
  sh.clear();
  sh.getRange('A1:H1').setValues([['Site', 'Status', 'QR scans', 'Unique people', 'Scans last 7 days',
    'Sign-ups', 'First scan', 'Last scan']]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange('A2').setFormula('=IFERROR(SORT(UNIQUE(FILTER(Scans!E2:E, Scans!E2:E<>""))),"")');
  sh.getRange('B2').setFormula('=ARRAYFORMULA(IF(A2:A="",,IFERROR(VLOOKUP(A2:A, {Scans!E2:E, Scans!F2:F}, 2, FALSE))))');
  sh.getRange('C2').setFormula('=ARRAYFORMULA(IF(A2:A="",,COUNTIFS(Scans!E2:E, A2:A, Scans!I2:I, "qr")))');
  sh.getRange('D2').setFormula('=ARRAYFORMULA(IF(A2:A="",,COUNTIFS(Scans!E2:E, A2:A, Scans!I2:I, "qr", Scans!K2:K, "yes")))');
  sh.getRange('E2').setFormula('=ARRAYFORMULA(IF(A2:A="",,COUNTIFS(Scans!E2:E, A2:A, Scans!I2:I, "qr", Scans!A2:A, ">="&(NOW()-7))))');
  sh.getRange('F2').setFormula('=ARRAYFORMULA(IF(A2:A="",,COUNTIF(Interest!D2:D, A2:A)))');
  sh.getRange('G2').setFormula('=MAP(A2:A, LAMBDA(s, IF(s="",, IFERROR(1/(1/MINIFS(Scans!A2:A, Scans!E2:E, s))))))');
  sh.getRange('H2').setFormula('=MAP(A2:A, LAMBDA(s, IF(s="",, IFERROR(1/(1/MAXIFS(Scans!A2:A, Scans!E2:E, s))))))');
  sh.getRange('G2:H').setNumberFormat('m/d/yyyy h:mm am/pm');
  sh.getRange('J1').setValue('Unique people = first visit from that phone. Sign-ups come from the Coming soon page.').setFontColor('#5b6865');
  sh.autoResizeColumns(1, 8);
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

const clip_ = (v, n) => String(v === null || v === undefined ? '' : v).slice(0, n || 200);

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false }); }
  const tz = Session.getScriptTimeZone();
  const now = new Date();
  const date = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  const time = Utilities.formatDate(now, tz, 'h:mm a');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.kind === 'scan') {
      tab_('Scans').appendRow([now, date, time, clip_(d.siteId, 80), clip_(d.site, 120), clip_(d.status, 30),
        clip_(d.unit, 60), clip_(d.code, 60), clip_(d.source, 20), clip_(d.visitor, 40), d.firstVisit ? 'yes' : 'no',
        clip_(d.device, 20), clip_(d.lang, 20), clip_(d.referrer, 200)]);
    } else if (d.kind === 'interest') {
      tab_('Interest').appendRow([now, date, clip_(d.siteId, 80), clip_(d.site, 120), clip_(d.unit, 60),
        clip_(d.name, 80), clip_(d.email, 120), clip_(d.phone, 40), clip_(d.vehicle, 80), clip_(d.useIt, 40),
        clip_(d.visitor, 40)]);
    } else if (d.kind === 'suggestion') {
      tab_('Suggestions').appendRow([now, date, clip_(d.who, 40), clip_(d.place, 120), clip_(d.where, 200),
        clip_(d.lat, 20), clip_(d.lon, 20), clip_(d.often, 40), clip_(d.name, 80), clip_(d.email, 120),
        clip_(d.phone, 40), clip_(d.vehicle, 80), clip_(d.notes, 1000), clip_(d.visitor, 40), '']);
    } else {
      return out_({ ok: false });
    }
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

function doGet() { return out_({ ok: true, service: 'evcsPLUS scan tracker' }); }
