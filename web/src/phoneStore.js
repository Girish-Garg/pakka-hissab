// What the phone remembers, so the app works offline. Only this file touches localStorage.
//
// { labourers: [rows], entries: [rows], waiting: [changes] }
// The rows are the last ones the server sent. waiting has the changes not in the CSV yet.

const KEY = 'hisaab';
const NOTHING_YET = { labourers: null, entries: null, waiting: [] };

// Damaged text, or a phone that blocks localStorage, counts as having no copy yet.
export function readPhone() {
  try {
    const phone = JSON.parse(localStorage.getItem(KEY));
    const isFine = [phone.labourers, phone.entries, phone.waiting].every(Array.isArray);
    return isFine ? phone : NOTHING_YET;
  } catch {
    return NOTHING_YET;
  }
}

// Gives back false if the phone is full or blocks localStorage, so the page can say so.
export function writePhone(phone) {
  return write(KEY, JSON.stringify(phone));
}

export function readLang() {
  try {
    return localStorage.getItem('lang') === 'en' ? 'en' : 'hi';
  } catch {
    return 'hi';
  }
}

export function writeLang(lang) {
  write('lang', lang);
}

function write(key, text) {
  try {
    localStorage.setItem(key, text);
    return true;
  } catch {
    return false;
  }
}
