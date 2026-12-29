// A row of faces to pick from. On a phone it slides sideways, on bigger screens it wraps.
// options: [{ value, face, left, name }]. The name is only shown if there is one.

import { useEffect, useRef } from 'react';
import Face from './Face.jsx';

export default function FacePicker({ label, options, chosen, onPick }) {
  const chosenButton = useRef(null);
  useEffect(() => {
    chosenButton.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);

  return (
    <div role="group" aria-label={label} className="flex gap-1.5 overflow-x-auto p-1.5 [scrollbar-width:none] sm:flex-wrap short:flex-nowrap">
      {options.map(({ value, face, left, name }) => {
        const isChosen = value === chosen;
        return (
          <button
            key={value}
            ref={isChosen ? chosenButton : null}
            type="button"
            aria-pressed={isChosen}
            aria-label={name ?? `${label} ${value}`}
            onClick={() => onPick(value)}
            className={`press flex w-18 shrink-0 flex-col items-center gap-2 text-base ${isChosen ? 'font-bold' : 'opacity-55'}`}
          >
            <Face face={face} left={left} className={`size-14.5 outline-leaf transition-[outline-color,outline-width] duration-150 ${isChosen ? 'outline-3 outline-offset-3' : 'outline-0 outline-offset-3'}`} />
            {name && <span className="max-w-full truncate">{name}</span>}
          </button>
        );
      })}
    </div>
  );
}
