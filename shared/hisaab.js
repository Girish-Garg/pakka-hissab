// All the rules of the hisaab. This file never opens a file or uses the internet,
// so the phone can run it offline and the server can run it too.
// It gets rows, and gives back balances, entries to confirm, and bad rows.

export const LATE_DAYS = 2; // written this many days late (or more) = confirm it
const TYPES = ['work', 'payment', 'advance', 'bill'];
const FACES = 6; // pictures in web/public/faces

export function buildHisaab(labourRows, entryRows, today) {
  const people = [];
  const bad = [];

  for (const row of labourRows) {
    const reason = labourerProblem(row, people.map((p) => p.name));
    if (reason) bad.push({ file: 'labour.csv', line: row.line, reason, text: row.labourer });
    else people.push(makePerson(row));
  }

  for (const row of entryRows) {
    const idTwice = row.id && entryRows.filter((other) => other.id === row.id).length > 1;
    const reason = idTwice ? 'idTwice' : entryProblem(row, people, today);
    if (reason) bad.push({ file: 'data.csv', line: row.line, reason, text: `${row.labourer} ${row.event_date}` });
    else people.find((p) => p.name === row.labourer).entries.push(makeEntry(row));
  }

  people.forEach(addBalance);
  return {
    people,
    // Only what he owes. Money a labourer owes him is not subtracted here.
    total: sum(people.filter((p) => p.balance > 0).map((p) => p.balance)),
    confirm: people.flatMap((p) => p.entries).filter((e) => e.confirmFirst).sort(mostDoubtfulFirst),
    bad,
  };
}

function makePerson(row) {
  const face = Number(row.face);
  return {
    line: row.line,
    name: row.labourer,
    face: face >= 1 && face <= FACES ? face : 1,
    wage: Number(row.wage),
    leftOn: row.left_on,
    entries: [],
  };
}

function makeEntry(row) {
  const daysLate = row.written_date ? daysBetween(row.event_date, row.written_date) : null;
  return {
    ...row,
    days: Number(row.days), // blank becomes 0
    amount: Number(row.amount),
    daysLate, // null = nobody knows when it was written
    confirmFirst: !row.confirmed && (daysLate === null || daysLate >= LATE_DAYS),
  };
}

// Balance = days worked x daily wage, minus everything already given.
function addBalance(person) {
  person.days = sum(person.entries.map((e) => e.days));
  person.earned = round(person.days * person.wage);
  person.given = sum(person.entries.map((e) => e.amount));
  person.balance = round(person.earned - person.given);
  // Someone who left stays in use until the last payment is written down.
  person.active = !person.leftOn || person.balance !== 0;
  person.entries.sort((a, b) => b.event_date.localeCompare(a.event_date));
}

// No written date first, then the most days late. In a tie, bills first.
function mostDoubtfulFirst(a, b) {
  const lateA = a.daysLate ?? Infinity;
  const lateB = b.daysLate ?? Infinity;
  if (lateA !== lateB) return lateB > lateA ? 1 : -1;
  return (b.type === 'bill') - (a.type === 'bill');
}

// When an entry is corrected, the old values are kept in its note.
export function keepOldValues(old, changed) {
  const before = ['labourer', 'event_date', 'type', 'days', 'amount', 'mode']
    .filter((column) => old[column] && String(old[column]) !== changed[column])
    .map((column) => old[column]);
  if (!before.length) return changed.note;
  return `${changed.note} (पहले: ${before.join(', ')})`.trim();
}

// The two functions below return the reason a row is bad, or null if it is fine.
// They check the rows in the files and also what he types on the page.
// The page has the Hindi and English sentence for each reason.
export function labourerProblem(row, otherNames) {
  if (row.tooManyCells) return 'tooManyCells';
  if (!row.labourer) return 'noName';
  if (otherNames.includes(row.labourer)) return 'nameTwice';
  if (row.wage_type !== 'daily') return 'wageNotDaily';
  if (!isPositive(row.wage)) return 'wageWrong';
  if (row.left_on && !isDate(row.left_on)) return 'leftOnWrong';
  return null;
}

export function entryProblem(row, people, today) {
  if (row.tooManyCells) return 'tooManyCells';
  if (!row.id) return 'noId';
  if (!people.some((p) => p.name === row.labourer)) return 'unknownLabourer';
  if (!isDate(row.event_date)) return 'eventDateWrong';
  if (row.event_date > today) return 'eventDateFuture';
  if (row.written_date && !isDate(row.written_date)) return 'writtenDateWrong';
  if (row.written_date > today) return 'writtenDateFuture';
  if (row.written_date && row.written_date < row.event_date) return 'writtenBeforeEvent';
  if (!TYPES.includes(row.type)) return 'typeWrong';
  if (row.confirmed && !isDate(row.confirmed)) return 'confirmedWrong';
  if (row.type === 'work') {
    if (!isPositive(row.days)) return 'daysWrong';
    if (row.amount) return 'workWithAmount';
  } else {
    if (!isPositive(row.amount)) return 'amountWrong';
    if (row.days) return 'moneyWithDays';
  }
  return null;
}

// True only for a real day written as YYYY-MM-DD. 2026-02-30 is not a real day.
function isDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(text);
  return !isNaN(date) && date.toISOString().startsWith(text);
}

function isPositive(text) {
  return /^\d+(\.\d+)?$/.test(text) && Number(text) > 0;
}

function daysBetween(from, to) {
  return (new Date(to) - new Date(from)) / (24 * 60 * 60 * 1000);
}

function sum(numbers) {
  return round(numbers.reduce((a, b) => a + b, 0));
}

function round(number) {
  return Math.round(number * 100) / 100; // to the paisa
}
