/**
 * High Score: Google Sheet leaderboard backend.
 *
 * Paste this whole file into your sheet's Apps Script editor (Extensions → Apps Script),
 * then Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone.
 * Full steps: SETUP.md.
 *
 * The app sends one row per player per round. Rows live on the "Scores" tab.
 * You can fix a total or remove a row right in the sheet; the leaderboard picks it up within 30 seconds.
 * (If that card saves another hole for the player, the app rewrites the row, so fix scores after the round.)
 */

var SHEET = 'Scores';
var COLS = ['id', 'name', 'division', 'round', 'total', 'played', 'holeCount', 'event', 'updatedAt', 'holes'];
var MAX_ROWS = 3000;

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Leaderboard read: every row as JSON.
function doGet() {
  var sh = sheet_();
  var values = sh.getDataRange().getValues();
  var head = values.shift();
  var scores = [];
  values.forEach(function (row) {
    if (!row[0]) return;
    var o = {};
    head.forEach(function (k, i) { o[k] = row[i]; });
    var holes = [];
    try { holes = JSON.parse(o.holes || '[]'); } catch (e) {}
    scores.push({
      id: String(o.id),
      name: String(o.name).replace(/^'/, ''),
      division: o.division === 'Advanced' ? 'Advanced' : 'General',
      round: Number(o.round) === 2 ? 2 : 1,
      total: Number(o.total) || 0,
      played: Number(o.played) || 0,
      holeCount: Number(o.holeCount) || 0,
      event: String(o.event || '').replace(/^'/, ''),
      updatedAt: o.updatedAt instanceof Date ? o.updatedAt.toISOString() : String(o.updatedAt || ''),
      holes: Array.isArray(holes) ? holes : []
    });
  });
  return json_({ ok: true, scores: scores });
}

// Score save: one player's round, added or updated by id.
function doPost(e) {
  var row;
  try { row = clean_(JSON.parse(e.postData.contents)); } catch (err) { row = null; }
  if (!row) return json_({ ok: false, error: 'invalid' });
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sh = sheet_();
    var last = sh.getLastRow();
    var ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    var at = ids.indexOf(row[0]);
    if (at < 0 && ids.length >= MAX_ROWS) return json_({ ok: false, error: 'full' });
    var target = at >= 0 ? at + 2 : last + 1;
    sh.getRange(target, 1, 1, COLS.length).setNumberFormat('@').setValues([row]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'busy' });
  } finally {
    lock.releaseLock();
  }
}

function text_(v, max) {
  if (typeof v !== 'string') return null;
  v = v.trim();
  if (!v || v.length > max) return null;
  return /^[=+\-@]/.test(v) ? "'" + v : v; // never let a name become a formula
}

function int_(v, min, max) {
  return typeof v === 'number' && Math.floor(v) === v && v >= min && v <= max ? v : null;
}

function clean_(d) {
  if (!d || typeof d !== 'object') return null;
  if (typeof d.id !== 'string' || !/^r[12]-[a-z0-9-]{1,70}$/.test(d.id)) return null;
  var name = text_(d.name, 50);
  var event = text_(d.event || 'High Score', 80);
  var division = d.division === 'Advanced' ? 'Advanced' : d.division === 'General' ? 'General' : null;
  var round = d.round === 1 || d.round === 2 ? d.round : null;
  var total = int_(d.total, -9999, 9999);
  var played = int_(d.played, 0, 36);
  var holeCount = int_(d.holeCount, 1, 36);
  if (!Array.isArray(d.holes) || d.holes.length > 36) return null;
  var holes = d.holes.map(function (h) { return h === null ? null : int_(h, -9999, 9999); });
  if (holes.some(function (h, i) { return h === null && d.holes[i] !== null; })) return null;
  if (!name || !event || !division || !round || total === null || played === null || holeCount === null) return null;
  if (d.id.charAt(1) !== String(round)) return null;
  return [d.id, name, division, String(round), String(total), String(played), String(holeCount), event,
          new Date().toISOString(), JSON.stringify(holes)];
}
