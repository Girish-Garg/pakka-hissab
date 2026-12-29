// One choice out of a few, like Cash or UPI. With an icon it becomes a tall tile.

import Icon from './Icon.jsx';

export default function Chip({ chosen, onClick, icon, children }) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onClick}
      className={`press flex items-center justify-center font-semibold ${icon ? 'h-18.5 flex-col gap-1 rounded-[18px] text-[17px] low:h-16' : 'min-h-13.5 gap-1.5 rounded-full px-4 low:min-h-12'} ${chosen ? 'bg-leaf text-white' : 'bg-chip'}`}
    >
      {icon && <Icon name={icon} className="size-7.5" />}
      {children}
    </button>
  );
}
