// A few chips next to each other to pick one from. options: [{ value, text, icon }]

import Chip from './Chip.jsx';

export default function Choices({ label, options, chosen, onPick }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-2">
      {options.map(({ value, text, icon }) => (
        <Chip key={value} icon={icon} chosen={value === chosen} onClick={() => onPick(value)}>
          {text}
        </Chip>
      ))}
    </div>
  );
}
