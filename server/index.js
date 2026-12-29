// The server: gives the page to the phone, and saves the phone's changes in the CSV files.
// The rules are in shared/, the CSV code is in csv.js, and voice is in voice.js.

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { alreadySaved, changeProblem, findRow } from 'shared/changes.js';
import { clean } from 'shared/text.js';
import { readRows, addRow, changeRow } from './csv.js';
import { speech, card } from './voice.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const { PORT = 3000, DATA_FOLDER = ROOT } = process.env; // both can be changed, to test on copies
const PAGE = join(ROOT, 'web', 'dist'); // made by "npm start"

const FILES = { entries: join(DATA_FOLDER, 'data.csv'), labourers: join(DATA_FOLDER, 'labour.csv') };
const COLUMNS = {
  entries: ['id', 'labourer', 'event_date', 'written_date', 'type', 'days', 'amount', 'mode', 'note', 'confirmed', 'removed'],
  labourers: ['labourer', 'work', 'wage_type', 'wage', 'joined_on', 'face', 'left_on'],
};

const app = express();
app.use(express.static(PAGE));
app.use(express.json({ limit: '5mb' })); // many days of offline changes can arrive together

// The phone sends its waiting changes, in the order he made them, and gets all the rows back.
// An empty list just gets the rows. The same list can safely arrive twice.
app.post('/api/sync', (req, res) => {
  const changes = req.body?.changes;
  if (!Array.isArray(changes)) return res.status(400).json({ error: 'server', detail: 'changes must be a list' });

  const refused = [];
  for (const change of changes) {
    const reason = saveChange(cleanChange(change));
    if (reason) refused.push({ id: change?.id, reason });
  }
  res.json({ ...readData(), refused });
});

app.post('/api/speech', express.raw({ type: 'audio/*', limit: '5mb' }), speech);
app.post('/api/card', card);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'server', detail: `No such address: ${req.originalUrl}` });
});

// Every other address is a page of the React app, which picks the page itself.
app.get('/*path', (req, res) => {
  res.sendFile('index.html', { root: PAGE });
});

// Any error above ends up here, so the page always gets an answer.
app.use((err, req, res, next) => {
  console.error(err);
  const fileIsOpen = ['EBUSY', 'EPERM', 'EACCES'].includes(err.code);
  if (fileIsOpen) return res.status(500).json({ error: 'fileOpen' });
  res.status(err.status ?? 500).json({ error: 'server', detail: err.message });
});

app.listen(PORT, () => console.log(`Pakka Hissab is running: http://localhost:${PORT}`));

function readData() {
  return { labourers: readRows(FILES.labourers), entries: readRows(FILES.entries) };
}

// Writes one change in its CSV file. Gives back the reason if it cannot be saved.
function saveChange(change) {
  if (!change) return 'changeWrong';
  const data = readData(); // read again for every change, because the one before it changed the file
  if (alreadySaved(data, change)) return null;
  const problem = changeProblem(data, change);
  if (problem) return problem;

  const { table, action, key, values } = change;
  if (action === 'add') addRow(FILES[table], values);
  else changeRow(FILES[table], findRow(data, table, key).line, values);
  return null;
}

// Keeps only the columns we know. Gives back null if this is not a change at all.
function cleanChange(change) {
  const { table, action, key, values } = change ?? {};
  if (!Object.hasOwn(COLUMNS, table) || !['add', 'edit'].includes(action)) return null;
  const known = Object.entries(values ?? {}).filter(([column]) => COLUMNS[table].includes(column));
  const cleaned = Object.fromEntries(known.map(([column, value]) => [column, clean(value)]));

  // The first column finds the row, so it must be the same as the key.
  const [keyColumn] = COLUMNS[table];
  if ((cleaned[keyColumn] ?? clean(key)) !== clean(key)) return null;
  return { table, action, key: clean(key), values: cleaned };
}
