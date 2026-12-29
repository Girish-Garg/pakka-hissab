// A line from the day it happened to the day it was written, with the gap in the middle.
// The dots are 22px high, so the line and the gap are centred 11px from the top.

import { useHisaab } from '../HisaabContext.jsx';
import { shortDate } from '../format.js';

export default function LateLine({ entry }) {
  const { t } = useHisaab();
  const gap = entry.daysLate === null ? '?' : `${entry.daysLate} ${t('daysLate')}`;
  return (
    <div className="relative mt-7 flex w-full max-w-95 justify-between text-soft low:mt-5 short:mt-3">
      <span className="absolute inset-x-10 top-[9px] h-1 bg-doubt" />
      <Day word={t('happened')} date={shortDate(entry.event_date)} dot="border-leaf bg-leaf" />
      <span className="absolute top-[11px] left-1/2 -translate-1/2 rounded-full bg-doubt px-2.5 py-1 font-bold whitespace-nowrap text-ink">{gap}</span>
      <Day word={t('written')} date={entry.written_date ? shortDate(entry.written_date) : '?'} dot="border-doubt bg-white" />
    </div>
  );
}

function Day({ word, date, dot }) {
  return (
    <div className="relative w-22.5">
      <span className={`mx-auto mb-2 block size-5.5 rounded-full border-5 ${dot}`} />
      {word}
      <b className="block text-xl text-ink">{date}</b>
    </div>
  );
}
