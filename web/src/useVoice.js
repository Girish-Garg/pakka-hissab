// Records what he says, sends it to the server and gives the answer to onResult.
//
//   const { phase, level, error, start, stop } = useVoice(onResult);
//
// phase: 'idle', 'listening' or 'working'
// level: how loud it is right now, 0 to 1, for the animation
// error: null, or a key in t('error'): voiceFailed, nothingHeard, micBlocked

import { useEffect, useRef, useState } from 'react';

const LONGEST_MS = 25_000; // Sarvam takes 30 seconds at most
const SHORTEST_MS = 500; // a quick double tap has no sound in it, and Sarvam cannot read such a clip
const WAIT_MS = 45_000; // longer than both timeouts on the server together

export function useVoice(onResult) {
  const [phase, setPhase] = useState('idle');
  const [level, setLevel] = useState(0);
  const [error, setError] = useState(null);
  const job = useRef(null); // while something is going on: an AbortController that can stop it
  const recorder = useRef(null);

  async function start() {
    if (job.current) return; // a double tap must not record twice
    job.current = new AbortController();
    const { signal } = job.current;
    setError(null);

    let answer = null;
    try {
      const clip = await record(signal, setLevel, (newRecorder) => {
        recorder.current = newRecorder;
        setPhase('listening');
      });
      setPhase('working');
      answer = await send(clip, signal);
    } catch (problem) {
      if (!signal.aborted) setError(errorKey(problem)); // if he left, there is nobody to tell
    }
    job.current = null;
    setPhase('idle');
    setLevel(0);
    if (answer) onResult(answer);
  }

  function stop() {
    if (recorder.current?.state === 'recording') recorder.current.stop();
  }

  // Leaving this page stops everything. Switching to another app stops the recording,
  // but not a clip that is already on its way.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && recorder.current?.state === 'recording') job.current?.abort();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      job.current?.abort();
    };
  }, []);

  return { phase, level, error, start, stop };
}

// Records until stop, 25 seconds or abort, and gives back the clip.
// However it ends, the microphone is switched off.
async function record(signal, onLevel, onStart) {
  // On a plain http page mediaDevices is missing. Then this line throws, and he sees voiceFailed.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  try {
    signal.throwIfAborted(); // he left while the browser was still asking for the microphone
    const recorder = new MediaRecorder(stream);
    const parts = [];
    recorder.ondataavailable = (event) => parts.push(event.data);
    const stopped = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = (event) => reject(event.error);
    });

    recorder.start();
    const startedAt = Date.now();
    const stopNow = () => recorder.state === 'recording' && recorder.stop();
    signal.addEventListener('abort', stopNow);
    const limit = setTimeout(stopNow, LONGEST_MS);
    watchLevel(recorder, onLevel);
    onStart(recorder);

    await stopped;
    clearTimeout(limit);
    signal.throwIfAborted();
    if (Date.now() - startedAt < SHORTEST_MS) throw new Error('nothingHeard');
    return new Blob(parts, { type: recorder.mimeType });
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}

// Tells onLevel how loud it is, ten times a second, until the recorder stops.
function watchLevel(recorder, onLevel) {
  const sound = new AudioContext();
  const analyser = sound.createAnalyser();
  sound.createMediaStreamSource(recorder.stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);

  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    const loudness = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
    onLevel(Math.min(1, loudness * 5)); // speech is far below 1, so it is made bigger. 5 is a guess.
  }, 100);

  recorder.addEventListener('stop', () => {
    clearInterval(timer);
    sound.close();
  });
}

// There is no check for "offline" here. With the phone on a USB cable, the server can be
// reached even when the phone says it is offline. If it really is offline, fetch throws.
async function send(clip, signal) {
  const response = await fetch('/api/voice', {
    method: 'POST',
    headers: { 'Content-Type': clip.type },
    body: clip,
    signal: AbortSignal.any([signal, AbortSignal.timeout(WAIT_MS)]),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error);
  return answer;
}

function errorKey(problem) {
  if (problem.name === 'NotAllowedError') return 'micBlocked';
  return problem.message === 'nothingHeard' ? 'nothingHeard' : 'voiceFailed';
}
