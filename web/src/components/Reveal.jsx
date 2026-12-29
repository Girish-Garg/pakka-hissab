// Opens and closes smoothly, so the things around it never jump.
// While it closes, it still shows what was in it last.

import { useEffect, useRef } from 'react';

export default function Reveal({ open, children }) {
  const last = useRef(null);
  useEffect(() => {
    if (open) last.current = children;
  });
  return (
    <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
      <div className={`min-h-0 min-w-0 overflow-hidden ${open ? '' : 'invisible'}`}>{open ? children : last.current}</div>
    </div>
  );
}
