// A few chips to pick one from, at most three next to each other. options: [{ value, text, icon }]

import Chip from './Chip.jsx';

export default function Choices({ label, options, chosen, onPick }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2 *:grow *:basis-[30%]">
      {options.map(({ value, text, icon }) => (
        <Chip key={value} icon={icon} chosen={value === chosen} onClick={() => onPick(value)}>
          {text}
        </Chip>
      ))}
    </div>
  );
}
