// The total, counting from the number he saw last to the new one in half a second.

import { useEffect, useState } from 'react';
import { money } from '../format.js';
import { reducedMotion } from '../useLeave.js';
import BigAmount from './BigAmount.jsx';

const COUNT_TIME = 500;
let lastTotal = 0; // outside the component, so it is still known when he comes back to this page

export default function CountUp({ amount }) {
  const [shown, setShown] = useState(lastTotal);

  useEffect(() => {
    const from = lastTotal;
    lastTotal = amount;
    if (from === amount || reducedMotion()) return setShown(amount);

    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const part = Math.min(1, (now - start) / COUNT_TIME);
      setShown(part === 1 ? amount : Math.round(from + (amount - from) * part));
      if (part < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  return (
    <BigAmount text={money(amount)} largest={66}>
      <span role="text" aria-label={money(amount)}>{money(shown)}</span>
    </BigAmount>
  );
}
