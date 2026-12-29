// Minus and plus for days worked, half a day at a time. Blank shows as 0 and cannot be saved.

import { useHisaab } from '../HisaabContext.jsx';
import { dayCount } from '../format.js';
import RoundButton from './RoundButton.jsx';

export default function DayStepper({ days, onChange }) {
  const { t } = useHisaab();
  const step = (change) => onChange(String(Math.max(0.5, Number(days) + change)));
  return (
    <div role="group" aria-label={t('howMuch')} className="flex h-18 items-center justify-center gap-5 low:h-16">
      <RoundButton icon="minus" label={t('less')} onClick={() => step(-0.5)} />
      <strong aria-live="polite" className="min-w-37.5 text-center text-[40px]">{dayCount(Number(days), t)}</strong>
      <RoundButton icon="plus" label={t('more')} onClick={() => step(0.5)} />
    </div>
  );
}
