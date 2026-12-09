// Paste all of this into your Google Sheet: Extensions → Apps Script → replace everything → Save.
// Then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
// Every form answer becomes one new row in the "Feedback" tab.

const SHEET_NAME = "Feedback";
const HEADERS = ["Date & Time", "Seat No.", "Name", "Rating (1-5)", "Opinion"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  const seat = text(p.seat, 20);
  const name = text(p.name, 60);
  const opinion = text(p.opinion, 2000);
  const rating = /^[1-5]$/.test(p.rating) ? Number(p.rating) : "";
  if (!seat || !name || !opinion) return ContentService.createTextOutput("missing fields");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two people submitting at the same moment get separate rows
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    // the leading ' keeps text as text: seat "012" stays "012", and nothing typed runs as a formula
    sheet.appendRow([new Date(), "'" + seat, "'" + name, rating, "'" + opinion]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}

// Opening the URL in a browser shows this, so you can check the deployment works.
function doGet() {
  return ContentService.createTextOutput("Calling System feedback is connected ✓");
}

function text(v, max) {
  return String(v == null ? "" : v).trim().slice(0, max);
}
