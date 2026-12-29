// What every page shares: the hisaab, the language, saving, and sending to the server.
// A page gets them with: const { hisaab, t, save } = useHisaab();
//
// Saving is: check the change, keep it on the phone, show it. This needs no internet.
// Sending is: give the waiting changes to the server and get all the rows back.

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { applyChange, changeProblem } from 'shared/changes.js';
import { buildHisaab } from 'shared/hisaab.js';
import { today } from 'shared/text.js';
import { readPhone, writePhone, readLang, writeLang } from './phoneStore.js';
import { WORDS } from './words.js';

const TRY_AGAIN = 30_000; // milliseconds between tries while something is waiting
const NEW_DAY = 60_000; // milliseconds between looks at the date. Wages are added when it changes.
const GIVE_UP = 20_000; // a request on a broken connection can hang for minutes
const DOUBLE_TAP = 700; // milliseconds. The same thing saved twice this fast is one tap by a shaky finger

const HisaabContext = createContext(null);
export const useHisaab = () => useContext(HisaabContext);

export function HisaabProvider({ children }) {
  const [phone, setPhone] = useState(readPhone); // what is on the screen, same as in localStorage
  const [day, setDay] = useState(today); // the app can stay open overnight
  const [lang, setLang] = useState(readLang);
  const [saveError, setSaveError] = useState(null); // { error, reason }
  const [sendError, setSendError] = useState(null); // { error, detail }
  const [connected, setConnected] = useState(true); // true until a sync fails, so nothing flashes at the start
  const running = useRef(null); // the sync that is going on now
  const lastSave = useRef({ what: '', time: 0 });
  const { pathname } = useLocation();

  const t = (key) => WORDS[lang][key]; // the word for this key in the chosen language

  const hisaab = useMemo(() => {
    if (!phone.labourers) return null;
    const { labourers, entries } = withWaiting(phone);
    return buildHisaab(labourers, entries, day);
  }, [phone, day]);

  // The hisaab as it would be after this change. Nothing is saved.
  function tryOut(change) {
    const { labourers, entries } = applyChange(withWaiting(phone), change);
    return buildHisaab(labourers, entries, day);
  }

  // Keeps the change on the phone and starts sending it. True means it is safe on the phone.
  function save(change) {
    const what = withoutId(change);
    if (what === lastSave.current.what && Date.now() - lastSave.current.time < DOUBLE_TAP) return false;
    const now = readPhone();
    if (!now.labourers) return fail({ error: 'phoneFull' }); // localStorage is blocked or was full
    const reason = changeProblem(withWaiting(now), change);
    if (reason) return fail({ error: 'notSaved', reason });

    // A refused change to the same row is replaced. If it went through later, it would undo this one.
    const others = now.waiting.filter((old) => !(old.refused && old.table === change.table && old.key === change.key));
    const next = { ...now, waiting: [...others, change] };
    if (!writePhone(next)) return fail({ error: 'phoneFull' });

    lastSave.current = { what, time: Date.now() };
    setPhone(next);
    setSaveError(null);
    sync();
    return true;
  }

  function fail(error) {
    setSaveError(error);
    return false;
  }

  function discard(id) {
    const now = readPhone();
    keep({ ...now, waiting: now.waiting.filter((change) => !(change.refused && change.id === id)) });
  }

  function keep(next) {
    setPhone(next);
    if (!writePhone(next)) setSaveError({ error: 'phoneFull' });
  }

  // Never two at once: if a sync is going on, everyone waits for that one.
  function sync() {
    running.current ??= sendWaiting().finally(() => (running.current = null));
    return running.current;
  }

  async function sendWaiting() {
    const sent = readPhone().waiting;
    const answer = await askServer(sent);
    const isOffline = answer.error === 'offline';
    setConnected(!isOffline);
    setSendError(answer.error && !isOffline ? answer : null); // offline is normal, not an error
    if (answer.error) return false;

    // Read the phone again: he may have saved something while we waited for the answer.
    const { labourers, entries, refused } = answer;
    const wasSent = (change) => sent.some((other) => other.id === change.id);
    const reasonFor = (change) => refused.find((other) => other.id === change.id)?.reason;
    const waiting = readPhone()
      .waiting.map((change) => ({ ...change, refused: reasonFor(change) }))
      .filter((change) => change.refused || !wasSent(change));
    keep({ labourers, entries, waiting });

    return waiting.every(wasSent) || sendWaiting(); // send what he saved in the meantime
  }

  useEffect(() => {
    const syncIfVisible = () => {
      if (document.visibilityState !== 'visible') return;
      setDay(today());
      sync();
    };
    sync();
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', syncIfVisible);
    return () => {
      window.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', syncIfVisible);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setDay(today()), NEW_DAY);
    return () => clearInterval(timer);
  }, []);

  const somethingWaits = phone.waiting.length > 0;
  useEffect(() => {
    if (!somethingWaits) return;
    const timer = setInterval(sync, TRY_AGAIN);
    return () => clearInterval(timer);
  }, [somethingWaits]);

  useEffect(() => {
    writeLang(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => setSaveError(null), [pathname]); // a new page starts without the old message

  const inWords = (error) =>
    error && [t('error')[error.error], t('reason')[error.reason], error.detail].filter(Boolean).join(' ');

  const shared = {
    hisaab,
    lang,
    setLang,
    t,
    save,
    tryOut,
    message: inWords(saveError),
    waiting: phone.waiting.filter((change) => !change.refused),
    refused: phone.waiting.filter((change) => change.refused),
    discard,
    sync,
    sendProblem: inWords(sendError),
    connected,
  };
  return <HisaabContext value={shared}>{children}</HisaabContext>;
}

// The rows from the server with every waiting change on top. Refused changes are left out.
function withWaiting({ labourers, entries, waiting }) {
  return waiting.filter((change) => !change.refused).reduce(applyChange, { labourers, entries });
}

// The change as text, to see if two are the same. Every new entry has its own id, so ids are left out.
function withoutId({ table, action, key, values }) {
  return JSON.stringify([table, action, action === 'edit' && key, { ...values, id: '' }]);
}

// The server's answer, or { error: 'offline' } if it did not answer.
async function askServer(changes) {
  try {
    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ changes }),
      signal: AbortSignal.timeout(GIVE_UP),
    });
    return await response.json();
  } catch {
    return { error: 'offline' };
  }
}
