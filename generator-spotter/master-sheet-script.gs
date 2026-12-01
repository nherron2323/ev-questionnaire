/** @OnlyCurrentDoc */
/**
 * Generator Spotter — master list
 *
 * Setup (once):
 *  1. Make a new Google Sheet (e.g. "Generator Spotter Master").
 *  2. Extensions → Apps Script. Delete what's there, paste this whole file, and change TEAM_CODE below.
 *  3. Save, then Deploy → New deployment → type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *     Click Deploy, approve the Google permission screens, and copy the Web app URL (ends in /exec).
 *  4. In Generator Spotter: Menu → Master list setup → paste the URL and the team code.
 *
 * After editing this script later: Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy.
 * The URL stays the same.
 *
 * You can add your own columns to the Master tab (e.g. "Mailer sent date"). The app leaves them alone.
 * You can also fix addresses right in the sheet; the app's Master view shows the sheet's version.
 */

const TEAM_CODE = 'CHANGE-ME';   // share this with your spotters; anyone without it can't read or add
const SHEET_NAME = 'Master';
const HEADERS = ['Pin ID', 'Date', 'Time', 'Spotter', 'Side', 'House #', 'Street', 'City', 'State', 'ZIP',
  'Full Address', 'Latitude', 'Longitude', 'GPS Accuracy (m)', 'Address Quality', 'Notes', 'Mailed',
  'Street View', 'Submitted At', 'Timestamp'];
const QUALITY = { 'address match': 'matched', 'estimated #': 'estimate', 'street only': 'street' };

// Run once from the editor to create the Master tab and grant permissions.
function setup() { sheet_(); }

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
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
    const q = get(r, 'Address Quality');
    return {
      id: get(r, 'Pin ID'), time: time, who: get(r, 'Spotter'),
      side: /even/i.test(get(r, 'Side')) ? 'even' : 'odd',
      num: get(r, 'House #'), street: get(r, 'Street'), city: get(r, 'City'), state: get(r, 'State'), zip: get(r, 'ZIP'),
      lat: parseFloat(get(r, 'Latitude')), lon: parseFloat(get(r, 'Longitude')),
      acc: parseInt(get(r, 'GPS Accuracy (m)'), 10) || 0,
      quality: QUALITY[q] || (get(r, 'House #') ? 'matched' : 'street'),
      status: 'done', notes: get(r, 'Notes'), mailed: /^y/i.test(get(r, 'Mailed')),
      submitted: get(r, 'Submitted At')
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
      return out_({ ok: true });
    }

    if (body.action !== 'submit') return out_({ ok: false, error: 'Unknown action' });
    const now = new Date().toISOString();
    const appends = [];
    let added = 0, updated = 0;
    (body.pins || []).forEach(p => {
      const map = {
        'Pin ID': p.id, 'Date': p.date, 'Time': p.clock, 'Spotter': p.who, 'Side': String(p.side || '').toUpperCase(),
        'House #': p.num, 'Street': p.street, 'City': p.city, 'State': p.state, 'ZIP': p.zip, 'Full Address': p.full,
        'Latitude': p.lat, 'Longitude': p.lon, 'GPS Accuracy (m)': p.acc, 'Address Quality': p.quality, 'Notes': p.notes,
        'Mailed': p.mailed ? 'Yes' : 'No', 'Street View': p.streetView, 'Submitted At': now, 'Timestamp': p.time
      };
      const i = ids.indexOf(String(p.id));
      if (i >= 0) {
        const r = i + 2;
        const cur = sh.getRange(r, 1, 1, width).getValues()[0];
        const row = head.map((n, j) => (n in map ? map[n] : cur[j]));   // keep your own extra columns
        if (c('Mailed') >= 0 && /^y/i.test(str_(cur[c('Mailed')]))) row[c('Mailed')] = 'Yes'; // never un-mail from a resubmit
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
    return out_({ ok: true, added: added, updated: updated });
  } finally {
    lock.releaseLock();
  }
}
