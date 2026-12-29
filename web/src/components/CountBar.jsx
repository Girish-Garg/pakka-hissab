// The yellow bar (entries to confirm) and the red bar (rows with a mistake). Hidden at zero.

import Icon from './Icon.jsx';

const COLOURS = {
  yellow: { bar: 'bg-doubt', count: 'bg-ink text-doubt' },
  red: { bar: 'bg-mistake text-white', count: 'bg-white text-mistake' },
};

export default function CountBar({ colour, count, children, onClick }) {
  if (count === 0) return null;
  const { bar, count: badge } = COLOURS[colour];
  return (
    <button type="button" onClick={onClick} className={`press flex min-h-16 w-full items-center gap-3.5 rounded-[18px] py-2 pr-4 pl-3 text-left text-[21px] font-bold ${bar}`}>
      <span className={`grid h-11 min-w-11 place-items-center rounded-full px-2 text-2xl ${badge}`}>{count}</span>
      <span className="flex-1">{children}</span>
      <Icon name="next" />
    </button>
  );
}
