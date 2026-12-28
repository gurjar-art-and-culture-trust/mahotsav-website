/**
 * Saves the website's forms to this spreadsheet, one tab per form.
 * Lives in the spreadsheet: Extensions > Apps Script. Setup steps are in the README ("Google Sheets").
 * Tabs and their headings are created the first time each form is used.
 * Each registration gets a number (GM26-0001, GM26-0002, ...), shown on the visitor's success screen and ID card.
 * A GET request answers how many people have registered and how many page views gurjarmahotsav.com has had, for
 * the live counters on the website. The page views come from Google Analytics (GA_PROPERTY below), which needs the
 * "Google Analytics Data API" service added under Services in the editor, and the owner of this script able to view
 * that property. Without either, the views are left out and the website hides that counter.
 */
var GA_PROPERTY = '571565407';
/* Views counted from this day on: before Google Tag Manager went live on the site (24 Dec 2026), so none are missed. */
var GA_FROM = '2026-12-01';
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
  /* New columns go on the end ("Reg no", then "Gotra"), so rows saved before them keep their places. */
  Registrations: [['Step', 'step']].concat(PERSON, DETAILS, [
    ['Reg no', 'ref'],
    ['Gotra', 'gotra'],
  ]),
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
    var sheet = tab(data.sheet);
    var started = data.step ? unfinishedRow(sheet, data) : 0;
    /* Step 2 keeps the number step 1 was given (the website sends it back as well). */
    var numbered = data.sheet === 'Registrations';
    if (numbered) data.ref = (started && refAt(sheet, started)) || (REF.test(data.ref || '') ? data.ref : nextRef(sheet));
    var row = TABS[data.sheet].map(function (column) {
      return asText(data[column[1]]);
    });
    if (started) sheet.getRange(started, 2, 1, row.length).setValues([row]);
    else sheet.appendRow([new Date()].concat(row));
    SpreadsheetApp.flush();
    return answer(numbered ? { ok: true, ref: data.ref } : { ok: true });
  } catch (error) {
    return answer({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

/** GET: how many people have registered (one row each) and how many page views the site has had, for the
    counters on the website. Nothing else is shown. */
function doGet() {
  return answer({ ok: true, registrations: Math.max(0, tab('Registrations').getLastRow() - 1), visits: pageViews() });
}

/**
 * Page views of gurjarmahotsav.com since GA_FROM, from Google Analytics. Asked at most every 10 minutes (Analytics
 * itself takes a few hours to add new views). When Analytics cannot answer, the last number it gave; null if it
 * never has. Run this once in the editor after adding the service, to allow the script to read Analytics.
 */
function pageViews() {
  var cache = CacheService.getScriptCache();
  var props = PropertiesService.getScriptProperties();
  var kept = cache.get('VIEWS');
  if (kept !== null) return Number(kept);
  try {
    var report = AnalyticsData.Properties.runReport(
      {
        dateRanges: [{ startDate: GA_FROM, endDate: 'today' }],
        metrics: [{ name: 'screenPageViews' }],
        dimensionFilter: { filter: { fieldName: 'hostName', stringFilter: { matchType: 'ENDS_WITH', value: 'gurjarmahotsav.com' } } },
      },
      'properties/' + GA_PROPERTY,
    );
    var rows = report.rows || [];
    var n = rows.length ? Math.max(0, Math.floor(Number(rows[0].metricValues[0].value)) || 0) : 0;
    cache.put('VIEWS', String(n), 600);
    props.setProperty('VIEWS', String(n));
    return n;
  } catch (error) {
    /* No Analytics service, no access, or over quota: the last number, if there is one. The reason shows under
       Executions in the editor. */
    console.warn('Google Analytics did not answer: ' + error);
    var last = props.getProperty('VIEWS');
    return last === null ? null : Number(last);
  }
}

var REF = /^GM26-[0-9A-Z]{4,6}$/;

/** The next registration number. The count is kept in the script, so deleting a row never hands its number out again. */
function nextRef(sheet) {
  var props = PropertiesService.getScriptProperties();
  var n = (Number(props.getProperty('REG_NO')) || Math.max(0, sheet.getLastRow() - 1)) + 1;
  props.setProperty('REG_NO', String(n));
  return 'GM26-' + (n < 1000 ? ('000' + n).slice(-4) : String(n));
}

/** The registration number already in a row, or ''. */
function refAt(sheet, row) {
  var rows = sheet.getDataRange().getValues();
  var at = rows[0].indexOf('Reg no');
  return at < 0 ? '' : String(rows[row - 1][at] || '');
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
  var headings = ['Received'].concat(
    TABS[name].map(function (column) {
      return column[0];
    }),
  );
  if (sheet) {
    /* A tab made before a column was added (Registrations' "Reg no" and "Gotra") gets the new headings. */
    if (sheet.getLastColumn() < headings.length) sheet.getRange(1, 1, 1, headings.length).setValues([headings]);
    return sheet;
  }
  sheet = book.insertSheet(name);
  sheet.appendRow(headings);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headings.length).setFontWeight('bold');
  sheet.getRange('A2:A').setNumberFormat('dd mmm yyyy, hh:mm am/pm');
  return sheet;
}

function answer(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
