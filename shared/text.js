// Small helpers that both the phone and the server use.

// One line of text, with the same letter always stored the same way.
// Without normalize(), two phones can type the same Hindi name differently.
export function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().normalize();
}

export function today() {
  return new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
}

// The time in milliseconds, written short, like "mjr0x4kz".
// The phone can make one without asking the server, and it cannot clash with 1, 2, 3 typed by hand.
export function newId() {
  return Date.now().toString(36);
}
