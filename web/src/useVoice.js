// Listens to one sentence, shows the words while he speaks, and gives the filled card to onResult.
//
//   const { phase, levels, spoken, words, error, start, stop } = useVoice(onResult);
//
// phase:  'idle', 'listening', 'writing' (sound to words) or 'filling' (words to card)
// levels: how loud the last moments were, each 0 to 1, for the moving bars
// spoken: true once a voice was heard. Before that there is nothing to send.
// words:  what was understood so far
// error:  null, or a key in t('error'): voiceFailed, nothingHeard, micBlocked

import { useEffect, useRef, useState } from 'react';
import { openMicrophone } from './microphone.js';

const SPEECH = 0.015; // louder than this counts as speaking. Raise it if noise is taken for a voice.
const SPEECH_TICKS = 3; // this many tenths of a second of it, so one knock is not a voice
const PAUSE_MS = 2500; // after he spoke, this much silence means he has finished
const NO_VOICE_MS = 8000; // if he says nothing at all, stop
const LONGEST_MS = 25_000; // Sarvam takes 30 seconds at most
const LIVE_MS = 1500; // time between two looks at what he said so far
const WAIT_MS = 25_000; // longer than the timeouts on the server
const FLAT = Array(24).fill(0);

export function useVoice(onResult) {
  const [phase, setPhase] = useState('idle');
  const [levels, setLevels] = useState(FLAT);
  const [spoken, setSpoken] = useState(false);
  const [words, setWords] = useState('');
  const [error, setError] = useState(null);
  const job = useRef(null); // while something is going on: an AbortController that can stop it
  const microphone = useRef(null);

  async function start() {
    if (job.current) return; // a double tap must not record twice
    job.current = new AbortController();
    const { signal } = job.current;
    setError(null);
    setWords('');
    setSpoken(false);

    let answer = null;
    try {
      const clip = await listen(signal);
      setPhase('writing');
      const { heard } = await ask('/api/speech', clip, signal);
      if (!heard) throw new Error('nothingHeard');
      setWords(heard);
      setPhase('filling');
      answer = await ask('/api/card', { heard }, signal);
    } catch (problem) {
      if (!signal.aborted) setError(errorKey(problem)); // if he left, there is nobody to tell
    }
    job.current = null;
    setPhase('idle');
    setLevels(FLAT);
    if (answer) onResult(answer);
  }

  // Records until he taps the button, stops talking, or takes too long. Gives back the clip.
  async function listen(signal) {
    let loudTicks = 0;
    let startedAt = Date.now();
    let lastLoud = startedAt;
    const hasSpoken = () => loudTicks >= SPEECH_TICKS;

    const mic = await openMicrophone((loudness) => {
      setLevels((old) => [...old.slice(1), toLevel(loudness)]);
      const now = Date.now();
      if (loudness > SPEECH) {
        loudTicks += 1;
        lastLoud = now;
      }
      if (hasSpoken()) setSpoken(true);
      const silence = now - lastLoud;
      if (silence > (hasSpoken() ? PAUSE_MS : NO_VOICE_MS) || now - startedAt > LONGEST_MS) mic.stop();
    });
    startedAt = lastLoud = Date.now(); // again, because the browser may have asked him about the microphone first
    microphone.current = mic;
    signal.addEventListener('abort', mic.stop);
    if (signal.aborted) mic.stop(); // he left while the browser was asking
    setPhase('listening');

    // The live words: what is recorded so far is sent again and again. If one try fails it does not
    // matter, because the whole clip is sent at the end.
    while (mic.isOn()) {
      await Promise.race([mic.stopped, sleep(LIVE_MS)]);
      if (!mic.isOn() || !hasSpoken()) continue;
      const look = ask('/api/speech', mic.clip(), signal)
        .then(({ heard }) => heard && mic.isOn() && setWords(heard))
        .catch(() => {});
      await Promise.race([mic.stopped, look]);
    }

    await mic.stopped;
    signal.throwIfAborted();
    if (!hasSpoken()) throw new Error('nothingHeard');
    return mic.clip();
  }

  // Leaving this page stops everything. Switching to another app stops the recording,
  // but not a clip that is already on its way.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && microphone.current?.isOn()) job.current?.abort();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      job.current?.abort();
    };
  }, []);

  return { phase, levels, spoken, words, error, start, stop: () => microphone.current?.stop() };
}

// The ear hears loudness in decibels, so the bars use them too. Silence is near 0, a loud voice near 1.
function toLevel(loudness) {
  const decibels = 20 * Math.log10(loudness + 0.0001);
  return Math.min(1, Math.max(0, (decibels + 50) / 38));
}

// Sends a clip or an object to our server and gives back its answer.
// There is no check for "offline" here. With the phone on a USB cable, the server can be
// reached even when the phone says it is offline. If it really is offline, fetch throws.
async function ask(address, body, signal) {
  const isClip = body instanceof Blob;
  const response = await fetch(address, {
    method: 'POST',
    headers: { 'Content-Type': isClip ? body.type : 'application/json' },
    body: isClip ? body : JSON.stringify(body),
    signal: AbortSignal.any([signal, AbortSignal.timeout(WAIT_MS)]),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error);
  return answer;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function errorKey(problem) {
  if (problem.name === 'NotAllowedError') return 'micBlocked';
  return problem.message === 'nothingHeard' ? 'nothingHeard' : 'voiceFailed';
}
