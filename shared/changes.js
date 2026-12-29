// A change is one thing he saved: a new row, or new values in an old row.
// The phone uses this file to show the change straight away, even offline.
// The server uses the same file to check it again and save it in the CSV.
//
// { id, table: 'entries' or 'labourers', action: 'add' or 'edit', key, values }
// key is the entry's id or the labourer's name. values uses the CSV column names.
// data is { labourers: [rows], entries: [rows] }.

import { GIVEN, buildHisaab, entryProblem, labourerProblem, keepOldValues } from './hisaab.js';
import { clean, newId, today } from './text.js';

const KEY_COLUMN = { entries: 'id', labourers: 'labourer' };

// ---- Making a change. card is what he filled in on the page. ----

export function addEntry(card) {
  const id = newId();
  return makeChange('entries', 'add', id, { id, ...entryValues(card), written_date: today(), confirmed: '', removed: '' });
}

export function confirmEntry(entry) {
  return makeChange('entries', 'edit', entry.id, { confirmed: today() });
}

export function correctEntry(entry, card) {
  const values = entryValues(card);
  return makeChange('entries', 'edit', entry.id, { ...values, note: keepOldValues(entry, values), confirmed: today() });
}

// It was written by mistake. The row stays in data.csv with this date, but it is not counted any more.
export function removeEntry(entry) {
  return makeChange('entries', 'edit', entry.id, { removed: today() });
}

export function addLabourer(card) {
  const labourer = clean(card.labourer);
  const values = { labourer, work: '', wage_type: 'daily', wage: clean(card.wage), joined_on: clean(card.joined_on), face: clean(card.face), left_on: '' };
  return makeChange('labourers', 'add', labourer, values);
}

// They left the job. Only their last day is written. Their entries are not touched.
export function removeLabourer(name, lastDay) {
  return makeChange('labourers', 'edit', name, { left_on: lastDay });
}

function makeChange(table, action, key, values) {
  return { id: newId(), table, action, key, values };
}

// A day off has days, everything else has an amount. Only money he gave is cash or UPI.
function entryValues(card) {
  const isAbsent = card.type === 'absent';
  return {
    labourer: clean(card.labourer),
    event_date: clean(card.event_date),
    type: clean(card.type),
    days: isAbsent ? clean(card.days) : '',
    amount: isAbsent ? '' : clean(card.amount),
    mode: GIVEN.includes(card.type) ? clean(card.mode) : '',
    note: clean(card.note),
  };
}

// ---- Using a change ----

// The reason this change cannot be saved, or null if it is fine.
export function changeProblem(data, { table, action, key, values }) {
  const row = findRow(data, table, key);
  if (action === 'edit' && !row) return 'notFound';
  const newRow = { ...(action === 'edit' && row), ...values };

  if (table === 'labourers') {
    const names = data.labourers.map((other) => other.labourer);
    return labourerProblem(newRow, action === 'add' ? names : names.filter((name) => name !== key));
  }
  // With the same id on two rows, nobody can tell which one he meant.
  const sameId = data.entries.filter((other) => other.id === key).length;
  if (sameId > (action === 'add' ? 0 : 1)) return 'idTwice';
  const { people } = buildHisaab(data.labourers, data.entries, today());
  // An old entry can belong to someone who left. A new one cannot, unless money is still owed.
  return entryProblem(newRow, action === 'add' ? people.filter((p) => p.active) : people, today());
}

// The data as it looks after this change. The old data is not touched.
export function applyChange(data, { table, action, key, values }) {
  const rows = data[table];
  const isIt = (row) => row[KEY_COLUMN[table]] === key;
  return {
    ...data,
    [table]: action === 'add' ? [...rows, values] : rows.map((row) => (isIt(row) ? { ...row, ...values } : row)),
  };
}

// The phone sends a change again if the answer got lost. This stops a second copy of the row.
// Editing twice is harmless, because the same values are written again.
export function alreadySaved(data, { table, action, key, values }) {
  const row = findRow(data, table, key);
  if (action !== 'add' || !row) return false;
  return table === 'entries' || (row.joined_on === values.joined_on && row.wage === values.wage);
}

export function findRow(data, table, key) {
  return data[table].find((row) => row[KEY_COLUMN[table]] === key);
}
