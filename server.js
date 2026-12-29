// Connects the page to the rules (hisaab.js) and the files (csv.js).
// Every route answers with the full new hisaab, or with an error the page can show.

import express from 'express';
import { readRows, addRow, changeRow, clean } from './csv.js';
import { buildHisaab, entryProblem, labourerProblem, keepOldValues } from './hisaab.js';

const PORT = 3000;
const app = express();
app.use(express.json());
app.use(express.static('dist'));

app.get('/api/hisaab', (req, res) => {
  res.json(readHisaab());
});

// A new entry. The id and the written date are added here, not by the page.
app.post('/api/entries', (req, res) => {
  const row = { ...entryFields(req.body), id: nextId(), written_date: today(), confirmed: '' };
  const problem = entryProblem(row, readHisaab().people.filter((p) => p.active), today());
  if (problem) return res.status(400).json({ error: 'notSaved', reason: problem });
  addRow('data.csv', row);
  res.json(readHisaab());
});

// "Correct" sends no fields. "Change" sends the corrected fields. Both confirm the entry.
app.post('/api/entries/:id/confirm', (req, res) => {
  const { people } = readHisaab();
  const entry = people.flatMap((p) => p.entries).find((e) => e.id === req.params.id);
  if (!entry) return res.status(404).json({ error: 'notFound' });

  let changes = {};
  if (req.body?.type) {
    changes = entryFields(req.body);
    const problem = entryProblem({ ...changes, id: entry.id, written_date: entry.written_date }, people, today());
    if (problem) return res.status(400).json({ error: 'notSaved', reason: problem });
    changes.note = keepOldValues(entry, changes);
  }
  changeRow('data.csv', entry.line, { ...changes, confirmed: today() });
  res.json(readHisaab());
});

app.post('/api/labourers', (req, res) => {
  const { labourer, wage, face } = req.body ?? {};
  const row = { labourer: clean(labourer), wage_type: 'daily', wage: clean(wage), joined_on: today(), face: clean(face) };
  const names = readRows('labour.csv').map((other) => other.labourer);
  const problem = labourerProblem(row, names);
  if (problem) return res.status(400).json({ error: 'notSaved', reason: problem });
  addRow('labour.csv', row);
  res.json(readHisaab());
});

// Removing only writes the date they left. Nothing in data.csv is touched.
app.post('/api/labourers/left', (req, res) => {
  const person = readHisaab().people.find((p) => p.name === clean(req.body?.labourer) && !p.leftOn);
  if (!person) return res.status(404).json({ error: 'notFound' });
  changeRow('labour.csv', person.line, { left_on: today() });
  res.json(readHisaab());
});

// Any error above ends up here, so the page always gets an answer.
app.use((err, req, res, next) => {
  console.error(err);
  const fileIsOpen = ['EBUSY', 'EPERM', 'EACCES'].includes(err.code);
  res.status(500).json(fileIsOpen ? { error: 'fileOpen' } : { error: 'server', detail: err.message });
});

app.listen(PORT, () => console.log(`Pakka Hissab is running: http://localhost:${PORT}`));

function readHisaab() {
  return buildHisaab(readRows('labour.csv'), readRows('data.csv'), today());
}

// Takes only the columns he can change. Work has days, everything else has an amount.
function entryFields(body) {
  const type = clean(body?.type);
  const isWork = type === 'work';
  return {
    labourer: clean(body?.labourer),
    event_date: clean(body?.event_date),
    type,
    days: isWork ? clean(body?.days) : '',
    amount: isWork ? '' : clean(body?.amount),
    mode: isWork ? '' : clean(body?.mode),
    note: clean(body?.note),
  };
}

function nextId() {
  const ids = readRows('data.csv').map((row) => Number(row.id) || 0);
  return String(Math.max(0, ...ids) + 1);
}

function today() {
  return new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
}
