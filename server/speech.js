// Speech to text. A voice clip goes to Sarvam, and one Hindi sentence comes back.

import { clean } from 'shared/text.js';

const SARVAM_URL = 'https://api.sarvam.ai/speech-to-text';
const TIMEOUT_MS = 15_000;
const MAX_NAMES = 50; // Sarvam refuses the whole request if there are more
const MAX_NAME_LENGTH = 64;

// Gives back '' if nothing was heard. Throws if Sarvam cannot be reached or says no.
export async function speechToText(clip, contentType, names) {
  const type = contentType.split(';')[0]; // audio/webm;codecs=opus becomes audio/webm, as in Sarvam's list

  const form = new FormData();
  form.append('model', 'saaras:v4');
  form.append('mode', 'transcribe'); // Hindi text, with numbers written as digits
  form.append('language_code', 'hi-IN');
  const keyterms = names.filter((name) => name.length <= MAX_NAME_LENGTH).slice(0, MAX_NAMES);
  if (keyterms.length) form.append('keyterms', JSON.stringify(keyterms)); // helps it hear the names right
  form.append('file', new Blob([clip], { type }), `clip.${type.split('/')[1]}`);

  const response = await fetch(SARVAM_URL, {
    method: 'POST',
    headers: { 'api-subscription-key': process.env.SARVAM_API_KEY },
    body: form,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Sarvam answered ${response.status} ${await response.text()}`);

  const { transcript } = await response.json();
  return clean(transcript);
}
