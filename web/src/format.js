// Turns numbers and dates into the text he sees.

export function money(number) {
  const paise = Number.isInteger(number) ? 0 : 2;
  return '₹' + number.toLocaleString('en-IN', { minimumFractionDigits: paise });
}

// Half days as he writes them in his register: "½ day", "1½ days".
export function dayCount(days, t) {
  const whole = Math.floor(days);
  const text = days - whole === 0.5 ? `${whole || ''}½` : days;
  return `${text} ${days > 0 && days <= 1 ? t('day') : t('days')}`;
}

// "2 days" for days off, "₹500" for everything else.
export function entryValue(entry, t) {
  return entry.type === 'absent' ? dayCount(Number(entry.days), t) : money(Number(entry.amount));
}

// "Bill, Cash"
export function entryKind(entry, t) {
  return [t(entry.type), entry.mode && (t(entry.mode) ?? entry.mode)].filter(Boolean).join(', ');
}

// "You owe", "Owes you" or "All settled"
export function direction(balance, t) {
  if (balance === 0) return t('clear');
  return balance > 0 ? t('give') : t('take');
}

// What a refused change was about, like "Ram Lal, 29/12, Advance, ₹500".
// An edit holds only the new values, so the entry it belongs to is looked up.
export function changeText({ table, key, values }, people, t) {
  const old = people.flatMap((p) => p.entries).find((entry) => entry.id === key);
  const entry = { ...old, ...values };
  if (table === 'labourers') return key;
  if (!entry.type) return `id ${key}`; // it is no longer in the file, so nothing else is known
  return [entry.labourer, shortDate(entry.event_date), t(entry.type), entryValue(entry, t)].join(', ');
}

// Names are Hindi and can have spaces, so they are encoded in the address.
export function personAddress(name) {
  return `/labourers/${encodeURIComponent(name)}`;
}

// 2026-12-29 becomes 29/12, and the year is added if it is not this year.
export function shortDate(text) {
  const [year, month, day] = text.split('-');
  const thisYear = String(new Date().getFullYear());
  return year === thisYear ? `${day}/${month}` : `${day}/${month}/${year}`;
}

// Today is dayBefore(0), yesterday is dayBefore(1). Gives YYYY-MM-DD.
export function dayBefore(count) {
  const day = new Date();
  day.setDate(day.getDate() - count);
  return day.toLocaleDateString('en-CA');
}
