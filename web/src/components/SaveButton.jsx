// Saves a change when he taps it. The saving always comes first, the movement after.
// Saved: onSaved() runs, and on a card the button turns into a drawn tick.
// Refused: the button shakes. The reason is in the message at the top.
//
// change   gives the change to save, like () => addEntry(card)
// leaving  from useLeave. While it is playing, a second tap does nothing.

import { useState } from 'react';
import { useHisaab } from '../HisaabContext.jsx';
import BigButton from './BigButton.jsx';
import Icon from './Icon.jsx';

export default function SaveButton({ change, onSaved, leaving, icon = 'tick', children, ...rest }) {
  const { save, t } = useHisaab();
  const [refused, setRefused] = useState(false);
  const saved = leaving === 'animate-card-down';

  function tap() {
    if (leaving) return;
    if (save(change())) onSaved();
    else setRefused(true);
  }

  return (
    <BigButton
      icon={saved ? null : icon}
      aria-label={saved ? t('done') : undefined}
      onClick={tap}
      className={refused ? 'animate-shake' : ''}
      onAnimationEnd={() => setRefused(false)}
      {...rest}
    >
      {saved ? <Icon name="tick" bold className="size-8.5 animate-tick [stroke-dasharray:30]" /> : children}
    </BigButton>
  );
}
