/** @OnlyCurrentDoc */
/**
 * Generator Spotter — master list
 *
 * Setup (once):
 *  1. Make a new Google Sheet (e.g. "Generator Spotter Master").
 *  2. Extensions → Apps Script. Delete what's there, paste this whole file, and change TEAM_CODE below.
 *  3. Save, run setup() once, then Deploy → New deployment → type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *     Click Deploy, approve the Google permission screens, and copy the Web app URL (ends in /exec).
 *  4. In Generator Spotter: Menu → Master list setup → paste the URL and the team code.
 *
 * After editing this script later: Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy.
 * The URL stays the same.
 *
 * Mailing (Mailbox Power):
 *  - Every row gets a Mail Status: "Needs check", "Duplicate", "Queued for mail" or "Mailed".
 *  - A row is queued only when the address is an official match (or you set Address Quality to "confirmed"),
 *    has a house number, and that address isn't already on the list. Queued rows are copied once to the
 *    "Mailing List" tab in the columns Mailbox Power's Zapier step asks for. Zapier watches that tab
 *    (trigger: New or Updated Spreadsheet Row, trigger column "Added"). After switching the Zap on,
 *    run restampMailingList() once so rows that were already there go through too.
 *  - To approve a "Needs check" row: fix the address if needed and set Address Quality to "confirmed".
 *    Editing House #, Street, City or ZIP by hand marks the row "confirmed" for you.
 *
 * You can add your own columns to either tab. The app and this script leave them alone.
 */

const TEAM_CODE = 'CHANGE-ME';   // share this with your spotters; anyone without it can't read or add
const SHEET_NAME = 'Master';
const MAIL_SHEET = 'Mailing List';
const MAIL_FIRST = 'Current', MAIL_LAST = 'Resident';   // name line on the postcard when the owner isn't known
const HEADERS = ['Pin ID', 'Date', 'Time', 'Spotter', 'Side', 'House #', 'Street', 'City', 'State', 'ZIP',
  'Full Address', 'Latitude', 'Longitude', 'GPS Accuracy (m)', 'Address Quality', 'Notes', 'Mailed',
  'Street View', 'Submitted At', 'Timestamp', 'Road Side', 'Heading', 'Mail Status'];
const MAIL_HEADERS = ['First Name', 'Last Name', 'Street', 'City', 'State', 'ZIP', 'Country', 'External ID',
  'Spotted', 'Spotter', 'Added'];
const QUALITY = { 'address match': 'matched', 'confirmed': 'matched', 'estimated #': 'estimate', 'street only': 'street' };
const GOOD = ['address match', 'confirmed'];

// Run once from the editor: creates/updates both tabs, adds missing columns, fills Mail Status.
function setup() { sheet_(); mailSheet_(); refreshMail_(); }

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  } else {
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const missing = HEADERS.filter(h => head.indexOf(h) < 0);
    if (missing.length) sh.getRange(1, head.length + 1, 1, missing.length).setValues([missing]);
  }
  sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold');
  return sh;
}

function mailSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(MAIL_SHEET);
  if (!sh) sh = ss.insertSheet(MAIL_SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(MAIL_HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, MAIL_HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function str_(v) {
  if (v instanceof Date) return v.toISOString();
  return v === null || v === undefined ? '' : String(v);
}

const ABBR_ = { street: 'st', st: 'st', road: 'rd', rd: 'rd', avenue: 'ave', ave: 'ave', lane: 'ln', ln: 'ln',
  drive: 'dr', dr: 'dr', court: 'ct', ct: 'ct', place: 'pl', pl: 'pl', route: 'rte', rte: 'rte', rt: 'rte',
  highway: 'hwy', hwy: 'hwy', turnpike: 'tpke', tpke: 'tpke', boulevard: 'blvd', blvd: 'blvd', terrace: 'ter',
  circle: 'cir', parkway: 'pkwy', north: 'n', south: 's', east: 'e', west: 'w', county: 'co' };
// Same address however it's spelled: "12 Main Street, 12571" == "12 main st 12571".
function mailKey_(num, street, zip) {
  const s = String(street || '').toLowerCase().replace(/[.,#]/g, ' ').split(/\s+/).filter(Boolean)
    .map(w => ABBR_[w] || w).join(' ');
  return [String(num || '').trim().toLowerCase(), s, String(zip || '').trim().slice(0, 5)].join('|');
}

// Recompute Mail Status for every row and copy newly approved addresses to the Mailing List tab (once each).
function refreshMail_() {
  const sh = sheet_(), ml = mailSheet_();
  const last = sh.getLastRow();
  if (last < 2) return { queued: 0 };
  const width = sh.getLastColumn();
  const head = sh.getRange(1, 1, 1, width).getValues()[0].map(String);
  const c = n => head.indexOf(n);
  const rows = sh.getRange(2, 1, last - 1, width).getValues();

  const mlHead = ml.getRange(1, 1, 1, ml.getLastColumn()).getValues()[0].map(String);
  const mc = n => mlHead.indexOf(n);
  const mlRows = ml.getLastRow() > 1 ? ml.getRange(2, 1, ml.getLastRow() - 1, mlHead.length).getValues() : [];
  const listed = {};
  mlRows.forEach(r => {
    const s = str_(r[mc('Street')]).trim();
    listed[mailKey_(s.split(' ')[0], s.split(' ').slice(1).join(' '), r[mc('ZIP')])] = true;
  });

  // Oldest sighting of an address keeps it; later ones are duplicates.
  const order = rows.map((r, i) => i).sort((a, b) => str_(rows[a][c('Timestamp')]).localeCompare(str_(rows[b][c('Timestamp')])));
  const seen = {}, status = new Array(rows.length), full = new Array(rows.length), appends = [];
  const now = new Date().toISOString();
  order.forEach(i => {
    const r = rows[i];
    const num = str_(r[c('House #')]).trim(), street = str_(r[c('Street')]).trim();
    const city = str_(r[c('City')]).trim(), state = str_(r[c('State')]).trim() || 'NY', zip = str_(r[c('ZIP')]).trim();
    full[i] = [[num, street].filter(Boolean).join(' '), city, [state, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const q = str_(r[c('Address Quality')]).trim().toLowerCase();
    const key = mailKey_(num, street, zip);
    const mailed = /^y/i.test(str_(r[c('Mailed')]));
    let st;
    if (!num || !street || !zip || GOOD.indexOf(q) < 0) st = mailed ? 'Mailed' : 'Needs check';
    else if (seen[key]) st = 'Duplicate';
    else {
      seen[key] = true;
      if (mailed) st = 'Mailed';
      else {
        st = 'Queued for mail';
        if (!listed[key]) {
          listed[key] = true;
          const v = {
            'First Name': MAIL_FIRST, 'Last Name': MAIL_LAST, 'Street': num + ' ' + street, 'City': city,
            'State': state, 'ZIP': zip, 'Country': 'US', 'External ID': str_(r[c('Pin ID')]),
            'Spotted': str_(r[c('Date')]).slice(0, 10), 'Spotter': str_(r[c('Spotter')]), 'Added': now
          };
          appends.push(mlHead.map(h => (h in v ? v[h] : '')));   // follows the tab's own column order
        }
      }
    }
    status[i] = st;
  });
  sh.getRange(2, c('Mail Status') + 1, rows.length, 1).setValues(status.map(s => [s]));
  if (c('Full Address') >= 0) sh.getRange(2, c('Full Address') + 1, rows.length, 1).setValues(full.map(s => [s]));
  if (appends.length) {
    const rng = ml.getRange(ml.getLastRow() + 1, 1, appends.length, mlHead.length);
    rng.setNumberFormat('@');
    rng.setValues(appends);
  }
  return { queued: appends.length };
}

// Run once right after the Zap is switched on: re-stamps "Added" on every Mailing List row so Zapier
// picks up the addresses that were already there. Mailbox Power updates existing contacts rather than duplicating.
function restampMailingList() {
  const ml = mailSheet_();
  const head = ml.getRange(1, 1, 1, ml.getLastColumn()).getValues()[0].map(String);
  const a = head.indexOf('Added'), n = ml.getLastRow() - 1;
  if (a < 0 || n < 1) return 0;
  const now = new Date().toISOString();
  ml.getRange(2, a + 1, n, 1).setValues(Array.from({ length: n }, () => [now]));
  return n;
}

// Hand edits on the Master tab: fixing an address counts as confirming it; then statuses refresh.
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() !== SHEET_NAME || e.range.getRow() < 2) return;
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const name = head[e.range.getColumn() - 1];
    if (['House #', 'Street', 'City', 'ZIP'].indexOf(name) >= 0 && e.range.getNumRows() === 1) {
      const q = head.indexOf('Address Quality');
      if (q >= 0) sh.getRange(e.range.getRow(), q + 1).setValue('confirmed');
    }
    if (['House #', 'Street', 'City', 'State', 'ZIP', 'Address Quality', 'Mailed'].indexOf(name) >= 0) refreshMail_();
  } catch (err) {}
}

// Read the whole master list (used by the app's Master view).
function doGet(e) {
  if (String((e && e.parameter && e.parameter.code) || '') !== TEAM_CODE) return out_({ ok: false, error: 'Wrong team code' });
  const sh = sheet_();
  const values = sh.getDataRange().getValues();
  const head = values.shift().map(String);
  const c = name => head.indexOf(name);
  const get = (r, name) => (c(name) < 0 ? '' : str_(r[c(name)]).trim());
  const pins = values.filter(r => get(r, 'Pin ID')).map(r => {
    let time = get(r, 'Timestamp');
    if (!time || isNaN(Date.parse(time))) {
      const d = c('Date') >= 0 ? r[c('Date')] : '';
      time = d instanceof Date ? d.toISOString() : new Date().toISOString();
    }
    const q = get(r, 'Address Quality').toLowerCase();
    const sd = get(r, 'Side').toLowerCase();
    return {
      id: get(r, 'Pin ID'), time: time, who: get(r, 'Spotter'),
      side: /even/.test(sd) ? 'even' : /odd/.test(sd) ? 'odd' : '', dir: get(r, 'Road Side').toLowerCase(),
      num: get(r, 'House #'), street: get(r, 'Street'), city: get(r, 'City'), state: get(r, 'State'), zip: get(r, 'ZIP'),
      lat: parseFloat(get(r, 'Latitude')), lon: parseFloat(get(r, 'Longitude')),
      acc: parseInt(get(r, 'GPS Accuracy (m)'), 10) || 0,
      quality: QUALITY[q] || (get(r, 'House #') ? 'estimate' : 'street'),
      status: 'done', notes: get(r, 'Notes'), mailed: /^y/i.test(get(r, 'Mailed')),
      submitted: get(r, 'Submitted At'), mailStatus: get(r, 'Mail Status')
    };
  }).filter(p => !isNaN(p.lat) && !isNaN(p.lon));
  return out_({ ok: true, pins: pins });
}

// Add or update pins ("submit"), or flip the Mailed flag ("mailed").
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'Bad request' }); }
  if (String(body.code || '') !== TEAM_CODE) return out_({ ok: false, error: 'Wrong team code' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const width = sh.getLastColumn();
    const head = sh.getRange(1, 1, 1, width).getValues()[0].map(String);
    const c = name => head.indexOf(name);
    if (c('Pin ID') < 0) return out_({ ok: false, error: 'The Master tab is missing its "Pin ID" column' });
    const last = sh.getLastRow();
    const ids = last > 1 ? sh.getRange(2, c('Pin ID') + 1, last - 1, 1).getValues().map(r => String(r[0])) : [];

    if (body.action === 'mailed') {
      const i = ids.indexOf(String(body.id));
      if (i < 0) return out_({ ok: false, error: 'That pin is not on the master list' });
      if (c('Mailed') >= 0) sh.getRange(i + 2, c('Mailed') + 1).setValue(body.mailed ? 'Yes' : 'No');
      refreshMail_();
      return out_({ ok: true });
    }

    if (body.action !== 'submit') return out_({ ok: false, error: 'Unknown action' });
    const now = new Date().toISOString();
    const appends = [];
    let added = 0, updated = 0;
    const ADDR = ['House #', 'Street', 'City', 'State', 'ZIP', 'Full Address', 'Address Quality', 'Side'];
    (body.pins || []).forEach(p => {
      const map = {
        'Pin ID': p.id, 'Date': p.date, 'Time': p.clock, 'Spotter': p.who, 'Side': String(p.side || '').toUpperCase(),
        'House #': p.num, 'Street': p.street, 'City': p.city, 'State': p.state, 'ZIP': p.zip, 'Full Address': p.full,
        'Latitude': p.lat, 'Longitude': p.lon, 'GPS Accuracy (m)': p.acc, 'Address Quality': p.quality, 'Notes': p.notes,
        'Mailed': p.mailed ? 'Yes' : 'No', 'Street View': p.streetView, 'Submitted At': now, 'Timestamp': p.time,
        'Road Side': String(p.dir || '').toUpperCase(), 'Heading': p.heading == null ? '' : p.heading
      };
      const i = ids.indexOf(String(p.id));
      if (i >= 0) {
        const r = i + 2;
        const cur = sh.getRange(r, 1, 1, width).getValues()[0];
        const row = head.map((n, j) => (n in map ? map[n] : cur[j]));   // keep your own extra columns
        if (c('Mailed') >= 0 && /^y/i.test(str_(cur[c('Mailed')]))) row[c('Mailed')] = 'Yes'; // never un-mail from a resubmit
        // An address someone confirmed by hand wins over whatever a phone sends later.
        if (c('Address Quality') >= 0 && /^confirmed$/i.test(str_(cur[c('Address Quality')]).trim())) {
          ADDR.forEach(n => { if (c(n) >= 0) row[c(n)] = cur[c(n)]; });
        }
        const rng = sh.getRange(r, 1, 1, width);
        rng.setNumberFormat('@');
        rng.setValues([row.map(str_)]);
        updated++;
      } else {
        appends.push(head.map(n => str_(n in map ? map[n] : '')));
        ids.push(String(p.id));
        added++;
      }
    });
    if (appends.length) {
      const rng = sh.getRange(sh.getLastRow() + 1, 1, appends.length, width);
      rng.setNumberFormat('@');   // keeps ZIPs, house numbers and timestamps exactly as sent
      rng.setValues(appends);
    }
    const m = refreshMail_();
    return out_({ ok: true, added: added, updated: updated, queued: m.queued });
  } finally {
    lock.releaseLock();
  }
}
