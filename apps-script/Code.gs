/**
 * Snapshot: the data side.
 *
 * Lives inside your Google Sheet (Extensions > Apps Script). It reads your main calendar, keeps your
 * to-do list on the "List" tab and reads your cool ideas from the "Ideas" tab.
 * Nothing gets in without your key. Your calendar is only ever read, never changed.
 */

const LIST = 'List';
const LIST_HEADERS = ['id', 'Item', 'Priority', 'Added', 'Crossed out'];
const IDEAS = 'Ideas';
const IDEA_HEADERS = ['Idea', 'Link', 'Notes'];

/** Run this once, allow access, then copy the key from the Execution log. */
function setup() {
  list_();
  ideas_();
  CalendarApp.getDefaultCalendar().getName(); // asks for calendar permission now rather than later
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('KEY');
  if (!key) {
    key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty('KEY', key);
  }
  Logger.log('Your key: ' + key);
}

/** If your key ever gets out, run this and connect each device again with the new one. */
function newKey() {
  PropertiesService.getScriptProperties().deleteProperty('KEY');
  setup();
}

// ---------- what the app talks to ----------

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_({ ok: false, error: 'Bad request' });
  }
  const key = PropertiesService.getScriptProperties().getProperty('KEY');
  if (!key || body.key !== key) return reply_({ ok: false, error: 'That key is not right.' });

  const actions = { today: today, add: add, check: check };
  if (!Object.prototype.hasOwnProperty.call(actions, body.fn)) return reply_({ ok: false, error: 'Unknown action' });
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    return reply_({ ok: true, result: actions[body.fn].apply(null, body.args || []) });
  } catch (err) {
    return reply_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('Snapshot is running.');
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

/** Everything the receipt needs. The app says when its day starts and ends, so time zones always match. */
function today(range) {
  const start = new Date(Number(range.start));
  const end = new Date(Number(range.end));
  if (isNaN(start) || isNaN(end) || end - start > 4 * 86400000) throw new Error('Bad dates');
  return {
    events: events_(start, end),
    list: readList_(start),
    ideas: readIdeas_(),
    sheetUrl: ideas_().getParent().getUrl() + '#gid=' + ideas_().getSheetId(),
  };
}

function events_(start, end) {
  const zone = Session.getScriptTimeZone();
  const day = function (d) {
    return Utilities.formatDate(d, zone, 'yyyy-MM-dd');
  };
  return CalendarApp.getDefaultCalendar()
    .getEvents(start, end)
    .filter(function (e) {
      return e.getMyStatus() !== CalendarApp.GuestStatus.NO; // skip anything you declined
    })
    .map(function (e) {
      const allDay = e.isAllDayEvent();
      const out = { title: e.getTitle(), start: +e.getStartTime(), end: +e.getEndTime(), allDay: allDay };
      if (allDay) {
        out.startDay = day(e.getAllDayStartDate());
        out.endDay = day(e.getAllDayEndDate());
      }
      return out;
    });
}

// ---------- the list ----------

function list_() {
  const book = SpreadsheetApp.getActive();
  let sheet = book.getSheetByName(LIST);
  if (!sheet) {
    sheet = book.insertSheet(LIST);
    sheet.getRange(1, 1, 1, LIST_HEADERS.length).setValues([LIST_HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange('A:B').setNumberFormat('@'); // plain text, so nothing is ever treated as a formula
    sheet.getRange('D:E').setNumberFormat('yyyy-mm-dd h:mm am/pm');
    sheet.hideColumns(1); // the id is for the app
  }
  return sheet;
}

function readList_(start) {
  const sheet = list_();
  const rows = sheet.getLastRow() - 1;
  if (rows < 1) return [];
  const values = sheet.getRange(2, 1, rows, LIST_HEADERS.length).getValues();
  const items = [];
  values.forEach(function (r, i) {
    const text = String(r[1]).trim();
    if (!text) return;
    let id = String(r[0]);
    if (!id) {
      // typed straight into the sheet: give it an id so the app can cross it out
      id = Utilities.getUuid();
      sheet.getRange(i + 2, 1).setValue(id);
    }
    const doneAt = r[4] instanceof Date ? +r[4] : r[4] ? 1 : 0;
    if (doneAt && doneAt < +start) return; // finished before today
    items.push({
      id: id,
      text: text,
      star: r[2] === true || /^(y|yes|true|x|\*|★)$/i.test(String(r[2]).trim()),
      added: r[3] instanceof Date ? +r[3] : i,
      doneAt: doneAt,
    });
  });
  return items;
}

function findRow_(sheet, id) {
  const hit = sheet.getRange('A:A').createTextFinder(String(id)).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

function add(item) {
  const sheet = list_();
  const text = String((item && item.text) || '').trim().slice(0, 500);
  if (!text || !item.id) throw new Error('Nothing to add');
  if (findRow_(sheet, item.id)) return true; // already saved by an earlier try
  const row = sheet.getLastRow() + 1;
  sheet.getRange(row, 1, 1, 2).setNumberFormat('@');
  sheet
    .getRange(row, 1, 1, LIST_HEADERS.length)
    .setValues([[String(item.id), text, item.star ? 'yes' : '', new Date(Number(item.added) || Date.now()), '']]);
  return true;
}

function check(id, doneAt) {
  const sheet = list_();
  const row = findRow_(sheet, id);
  if (row > 1) sheet.getRange(row, 5).setValue(doneAt ? new Date(Number(doneAt)) : '');
  return true;
}

// ---------- cool ideas ----------

function ideas_() {
  const book = SpreadsheetApp.getActive();
  let sheet = book.getSheetByName(IDEAS);
  if (!sheet) {
    sheet = book.insertSheet(IDEAS);
    sheet.getRange(1, 1, 1, IDEA_HEADERS.length).setValues([IDEA_HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 260).setColumnWidth(2, 320).setColumnWidth(3, 320);
  }
  return sheet;
}

function readIdeas_() {
  const sheet = ideas_();
  const rows = sheet.getLastRow() - 1;
  if (rows < 1) return [];
  const range = sheet.getRange(2, 1, rows, 2);
  const values = range.getDisplayValues();
  const rich = range.getRichTextValues();
  return values
    .map(function (r, i) {
      // use the Link column, or a link attached to either cell
      const attached = [rich[i][1], rich[i][0]]
        .map(function (cell) {
          return cell && cell.getLinkUrl();
        })
        .filter(Boolean)[0];
      return { text: r[0].trim(), link: attached || r[1].trim() };
    })
    .filter(function (idea) {
      return idea.text;
    });
}
