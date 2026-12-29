// The two voice addresses. Neither of them saves anything.
// POST /api/speech   a voice clip comes in, his words go back. Also used while he is still speaking.
// POST /api/card     his words come in, a filled card goes back.

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHisaab } from 'shared/hisaab.js';
import { clean, today } from 'shared/text.js';
import { fillCard } from './agent.js';
import { readRows } from './csv.js';
import { speechToText } from './speech.js';

const FOLDER = process.env.DATA_FOLDER ?? fileURLToPath(new URL('..', import.meta.url));
const KEYS = ['SARVAM_API_KEY', 'ANTHROPIC_API_KEY'];
const MAX_LETTERS = 1000; // 25 seconds of speech is far less

export async function speech(req, res) {
  try {
    needKey('SARVAM_API_KEY');
    const hasSound = req.body?.length > 0;
    const heard = hasSound ? await speechToText(req.body, req.headers['content-type'], readNames().forEntry) : '';
    res.json({ heard }); // '' if there were no words in it
  } catch (error) {
    console.error('Voice, speech step failed:', reason(error));
    res.status(502).json({ error: 'voiceFailed' });
  }
}

export async function card(req, res) {
  const heard = clean(req.body?.heard).slice(0, MAX_LETTERS);
  if (!heard) return res.status(400).json({ error: 'nothingHeard' });
  console.log(`Voice, heard: ${heard}`);
  try {
    needKey('ANTHROPIC_API_KEY');
    res.json({ heard, ...(await fillCard({ sentence: heard, today: today(), names: readNames() })) });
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

function needKey(key) {
  if (!process.env[key]) throw new Error(`${key} is not in .env`);
}

// What went wrong, for the server log. An error message can repeat a key, so keys are cut out.
function reason(error) {
  const text = [error.message, error.cause?.code].filter(Boolean).join(' ');
  return KEYS.reduce((line, key) => (process.env[key] ? line.replaceAll(process.env[key], key) : line), text);
}
