// POST /api/voice. A voice clip comes in, and a filled card goes back to the page. Saves nothing.

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHisaab } from 'shared/hisaab.js';
import { today } from 'shared/text.js';
import { fillCard } from './agent.js';
import { readRows } from './csv.js';
import { speechToText } from './speech.js';

const FOLDER = process.env.DATA_FOLDER ?? fileURLToPath(new URL('..', import.meta.url));
const KEYS = ['SARVAM_API_KEY', 'ANTHROPIC_API_KEY'];

export async function voice(req, res) {
  let names;
  let heard;
  try {
    const missing = KEYS.find((key) => !process.env[key]);
    if (missing) throw new Error(`${missing} is not in .env`);
    if (!req.body?.length) return res.status(422).json({ error: 'nothingHeard' });
    names = readNames();
    heard = await speechToText(req.body, req.headers['content-type'], names.forEntry);
  } catch (error) {
    console.error('Voice, speech step failed:', reason(error));
    return res.status(502).json({ error: 'voiceFailed' });
  }
  if (!heard) return res.status(422).json({ error: 'nothingHeard' });

  try {
    const card = await fillCard({ sentence: heard, today: today(), names });
    res.json({ heard, ...card });
  } catch (error) {
    console.error('Voice, card step failed:', reason(error));
    // The page opens the entry card with his sentence and today's date. Nobody knows here if he
    // said a day, so dayNotSaid is true. A wrong "today" without that line would hide a late entry.
    res.json({ heard, card: null, fields: {}, dayNotSaid: true, moreThanOne: false });
  }
}

// Only names leave this function. Wages, balances and entries stay here.
function readNames() {
  const labourRows = readRows(join(FOLDER, 'labour.csv'));
  const { people } = buildHisaab(labourRows, readRows(join(FOLDER, 'data.csv')), today());
  return {
    forEntry: people.filter((p) => p.active).map((p) => p.name), // also someone who left but is still owed money
    toRemove: people.filter((p) => !p.leftOn).map((p) => p.name),
    taken: labourRows.map((row) => row.labourer), // everyone ever, so a new name cannot be used twice
  };
}

// What went wrong, for the server log. An error message can repeat a key, so keys are cut out.
function reason(error) {
  const text = [error.message, error.cause?.code].filter(Boolean).join(' ');
  return KEYS.reduce((line, key) => (process.env[key] ? line.replaceAll(process.env[key], key) : line), text);
}
