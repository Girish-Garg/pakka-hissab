// The microphone: records, and tells how loud it is. Knows nothing about the server or the page.
//
//   const mic = await openMicrophone(onLoudness);
//   mic.isOn()          true while it records
//   mic.clip()          everything recorded so far, as one sound file
//   mic.stop()
//   await mic.stopped   waits until it has stopped and is switched off

const PART_MS = 500; // the recording grows in parts of this length, so clip() can be used before the end
const TICK_MS = 100;

// onLoudness gets a number ten times a second. Silence is 0, speech is about 0.05.
export async function openMicrophone(onLoudness) {
  // On a plain http page mediaDevices is missing. Then this line throws, and he sees voiceFailed.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  const parts = [];
  recorder.ondataavailable = (event) => parts.push(event.data);

  const stopMeasuring = measure(stream, onLoudness);
  const stopped = new Promise((resolve, reject) => {
    recorder.onstop = resolve;
    recorder.onerror = (event) => reject(event.error);
  }).finally(() => {
    stopMeasuring();
    stream.getTracks().forEach((track) => track.stop());
  });

  recorder.start(PART_MS);
  return {
    stopped,
    isOn: () => recorder.state === 'recording',
    stop: () => recorder.state === 'recording' && recorder.stop(),
    clip: () => new Blob(parts, { type: recorder.mimeType }),
  };
}

function measure(stream, onLoudness) {
  const sound = new AudioContext();
  const analyser = sound.createAnalyser();
  sound.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);

  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    onLoudness(Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length));
  }, TICK_MS);

  return () => {
    clearInterval(timer);
    sound.close();
  };
}
