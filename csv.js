// Reads and saves the CSV files. Knows nothing about wages or balances.

import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import Papa from 'papaparse';

// The rows as objects, like { line: 2, labourer: '...', wage: '...' }.
export function readRows(file) {
  const [header, ...rows] = readTable(file);
  return rows
    .map((cells, i) => {
      const row = { line: i + 2, tooManyCells: cells.length > header.length };
      header.forEach((name, n) => (row[clean(name)] = clean(cells[n])));
      return row;
    })
    .filter((row, i) => rows[i].some((cell) => clean(cell))); // skip empty lines
}

export function addRow(file, values) {
  const table = readTable(file);
  table.push(table[0].map((name) => values[clean(name)] ?? ''));
  saveTable(file, table);
}

// Changes some cells of one row. Every other row stays as it is, even a bad one.
export function changeRow(file, line, values) {
  const table = readTable(file);
  const header = table[0].map(clean);
  for (const [name, value] of Object.entries(values)) {
    table[line - 1][header.indexOf(name)] = value;
  }
  saveTable(file, table);
}

// One line of text, with the same letter always stored the same way.
// Without normalize(), two phones can type the same Hindi name differently.
export function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().normalize();
}

// The whole file as a list of rows, each row a list of cells. Row 0 is the header.
function readTable(file) {
  const { data, errors } = Papa.parse(readFileSync(file, 'utf8'));
  // An unclosed " would swallow all the rows after it, so stop and say so.
  const quote = errors.find((e) => e.type === 'Quotes');
  if (quote) throw new Error(`${file}: a " is not closed properly near line ${quote.row + 1}`);
  return data;
}

// Writes a new file first and then swaps it in, so a crash cannot leave half a file.
function saveTable(file, table) {
  const rows = table.filter((cells) => cells.some((cell) => clean(cell)));
  writeFileSync(`${file}.new`, Papa.unparse(rows, { newline: '\n' }) + '\n');
  renameSync(`${file}.new`, file);
}
