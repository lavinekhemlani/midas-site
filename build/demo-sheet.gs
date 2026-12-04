/* Google Apps Script for the "Midas demo requests" sheet.
   Setup (once):
   1. Open the sheet > Extensions > Apps Script, delete what is there, paste this file, Save.
   2. Deploy > New deployment > type: Web app. Execute as: Me. Who has access: Anyone. Deploy, and authorise.
   3. Copy the Web app URL (ends in /exec) into content/home.json > cta.sheetUrl, rebuild and push.
   Each demo request then lands as a new row. */
function doPost(e) {
  var p = (e && e.parameter) || {};
  var clean = function (v) { v = String(v || '').slice(0, 2000); return /^[=+\-@]/.test(v) ? "'" + v : v; }; // no formulas from the web
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  sheet.appendRow([new Date(), clean(p.name), clean(p.email), clean(p.phone), clean(p.company), clean(p.needs), clean(p.intent || 'demo'), clean(p.page)]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
