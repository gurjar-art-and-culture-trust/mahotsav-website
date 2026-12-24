/**
 * Saves the website's forms to this spreadsheet, one tab per form.
 * Lives in the spreadsheet: Extensions > Apps Script. Setup steps are in the README ("Google Sheets").
 * Tabs and their headings are created the first time each form is used.
 */
var PERSON = [
  ['Name', 'name'],
  ['Phone', 'phone'],
  ['Email', 'email'],
  ['City / State', 'city'],
];
var DETAILS = [
  ['Joining as', 'role'],
  ['Organisation / Group', 'organisation'],
  ['Message', 'message'],
];
/* Each tab's columns after "Received": [heading, field sent by the website]. */
var TABS = {
  'Join the Mahotsav': PERSON.concat(DETAILS),
  'Register Interest': PERSON.concat([['Joining as', 'role']]),
  Registrations: [['Step', 'step']].concat(PERSON, DETAILS),
  Feedback: [['Rating', 'rating']].concat(PERSON, [['Message', 'message']]),
  'Other Enquiries': PERSON.concat(DETAILS),
};

/** Run once by hand: makes the tabs and the secret, and prints the secret in the Execution log. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  props.setProperty('SPREADSHEET_ID', SpreadsheetApp.getActiveSpreadsheet().getId());
  Object.keys(TABS).forEach(tab);
  Logger.log('SHEETS_SECRET=' + props.getProperty('SECRET'));
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var data = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (!secret || data.secret !== secret) return answer({ ok: false, error: 'wrong secret' });
    if (!Object.prototype.hasOwnProperty.call(TABS, data.sheet)) return answer({ ok: false, error: 'unknown sheet' });
    lock.waitLock(8000);
    var row = TABS[data.sheet].map(function (column) {
      return asText(data[column[1]]);
    });
    var sheet = tab(data.sheet);
    var started = data.step ? unfinishedRow(sheet, data) : 0;
    if (started) sheet.getRange(started, 2, 1, row.length).setValues([row]);
    else sheet.appendRow([new Date()].concat(row));
    SpreadsheetApp.flush();
    return answer({ ok: true });
  } catch (error) {
    return answer({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * The row where this person did step 1 and has not finished, or 0. Matching the name and city as well as the
 * phone keeps a family that registers from one phone on separate rows; finished rows are never touched.
 */
function unfinishedRow(sheet, data) {
  var rows = sheet.getDataRange().getValues();
  var at = function (heading) {
    return rows[0].indexOf(heading);
  };
  var same = function (row, heading, value) {
    return String(row[at(heading)]) === String(value || '');
  };
  for (var i = rows.length - 1; i > 0; i--) {
    if (
      same(rows[i], 'Step', 'Step 1') &&
      same(rows[i], 'Phone', data.phone) &&
      same(rows[i], 'Name', data.name) &&
      same(rows[i], 'City / State', data.city)
    )
      return i + 1;
  }
  return 0;
}

/** A leading apostrophe makes Sheets keep the value as plain text: "+91..." and "=..." are never run as formulas. */
function asText(value) {
  return value ? "'" + value : '';
}

function tab(name) {
  var book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
  var sheet = book.getSheetByName(name);
  if (sheet) return sheet;
  sheet = book.insertSheet(name);
  var headings = ['Received'].concat(
    TABS[name].map(function (column) {
      return column[0];
    }),
  );
  sheet.appendRow(headings);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headings.length).setFontWeight('bold');
  sheet.getRange('A2:A').setNumberFormat('dd mmm yyyy, hh:mm am/pm');
  return sheet;
}

function answer(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
