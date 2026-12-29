// All the rules of the hisaab. This file never opens a file or uses the internet,
// so the phone can run it offline and the server can run it too.
// It gets rows, and gives back balances, entries to confirm, and bad rows.

export const LATE_DAYS = 2; // written this many days late (or more) = confirm it
export const GIVEN = ['payment', 'advance', 'bill']; // money he gave
export const TYPES = [...GIVEN, 'absent', 'extra']; // a normal day of work is never written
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
    else if (row.removed) continue; // written by mistake. The row stays in the file, but it is not counted.
    else people.find((p) => p.name === row.labourer).entries.push(makeEntry(row));
  }

  people.forEach((person) => addBalance(person, today));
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
    joinedOn: row.joined_on,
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

// Every day counts as worked from the day they joined, so only days off are written, like in his register.
// Balance = (all days - days off) x daily wage + extra wage - everything already given.
function addBalance(person, today) {
  const written = (...types) => person.entries.filter((e) => types.includes(e.type));
  person.absent = sum(written('absent').map((e) => Math.min(e.days, daysCounted(e.event_date, person, today))));
  person.days = daysCounted(person.joinedOn, person, today) - person.absent;
  person.wages = round(person.days * person.wage);
  person.earned = round(person.wages + sum(written('extra').map((e) => e.amount)));
  person.given = sum(written(...GIVEN).map((e) => e.amount));
  person.balance = round(person.earned - person.given);
  // Someone who left stays in use until the last payment is written down.
  person.active = !person.leftOn || person.balance !== 0;
  person.entries.sort((a, b) => b.event_date.localeCompare(a.event_date));
}

// How many days, from this date on, have a wage. Today is not over yet, so it is counted from tomorrow.
// For someone who left, their last day is still counted, and nothing after it.
function daysCounted(from, { leftOn }, today) {
  const over = daysBetween(from, today);
  return Math.max(0, leftOn ? Math.min(over, daysBetween(from, leftOn) + 1) : over);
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
  if (!isDate(row.joined_on)) return 'joinedOnWrong'; // wages are counted from this day
  if (row.left_on && !isDate(row.left_on)) return 'leftOnWrong';
  return null;
}

export function entryProblem(row, people, today) {
  if (row.tooManyCells) return 'tooManyCells';
  if (!row.id) return 'noId';
  const person = people.find((p) => p.name === row.labourer);
  if (!person) return 'unknownLabourer';
  if (!isDate(row.event_date)) return 'eventDateWrong';
  if (row.event_date > today) return 'eventDateFuture';
  if (row.written_date && !isDate(row.written_date)) return 'writtenDateWrong';
  if (row.written_date > today) return 'writtenDateFuture';
  if (row.written_date && row.written_date < row.event_date) return 'writtenBeforeEvent';
  if (!TYPES.includes(row.type)) return 'typeWrong';
  if (row.confirmed && !isDate(row.confirmed)) return 'confirmedWrong';
  if (row.removed && !isDate(row.removed)) return 'removedWrong';
  if (row.type === 'absent') {
    if (!isPositive(row.days)) return 'daysWrong';
    if (row.amount) return 'absentWithAmount';
    if (row.event_date < person.joinedOn) return 'beforeJoining';
    if (!row.removed && person.entries.some((other) => isSameAbsence(row, other))) return 'absentTwice';
  } else {
    if (!isPositive(row.amount)) return 'amountWrong';
    if (row.days) return 'moneyWithDays';
  }
  return null;
}

// Two different entries that take off the same day. Counting both would cut the wage twice.
function isSameAbsence(a, b) {
  if (b.type !== 'absent' || a.id === b.id) return false;
  const gap = daysBetween(a.event_date, b.event_date);
  return gap < Math.ceil(a.days) && -gap < Math.ceil(b.days); // half a day still takes up its date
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
