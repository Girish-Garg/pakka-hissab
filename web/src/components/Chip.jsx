// One choice out of a few, like Cash or UPI. With an icon it becomes a tall tile.

import Icon from './Icon.jsx';

export default function Chip({ chosen, onClick, icon, children }) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onClick}
      className={`press flex items-center justify-center gap-1.5 font-semibold ${icon ? 'h-21 flex-col rounded-[18px] text-[17px] low:h-19' : 'min-h-13.5 rounded-full px-4 low:min-h-12'} ${chosen ? 'bg-leaf text-white' : 'bg-chip'}`}
    >
      {icon && <Icon name={icon} className="size-7.5" />}
      {children}
    </button>
  );
}
