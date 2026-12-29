// Pick a day: today, yesterday, or any day from the calendar up to today.

import { useHisaab } from '../HisaabContext.jsx';
import { dayBefore } from '../format.js';
import Chip from './Chip.jsx';

export default function DayPicker({ day, onChange, label }) {
  const { t } = useHisaab();
  const name = label ?? t('when');
  const [today, yesterday] = [dayBefore(0), dayBefore(1)];
  return (
    <div role="group" aria-label={name} className="flex flex-wrap gap-2">
      <Chip chosen={day === today} onClick={() => onChange(today)}>{t('today')}</Chip>
      <Chip chosen={day === yesterday} onClick={() => onChange(yesterday)}>{t('yesterday')}</Chip>
      <input
        type="date"
        aria-label={name}
        max={today}
        value={day}
        onChange={(event) => onChange(event.target.value)}
        className="h-13.5 min-w-35.5 flex-1 rounded-full bg-chip px-3.5 text-[17px] font-semibold focus-visible:outline-leaf low:h-12"
      />
    </div>
  );
}
