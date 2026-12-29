// The amount with an arrow. Up and out: he owes them. Blue, down and in: they owe him.

import { useHisaab } from '../HisaabContext.jsx';
import { direction, money } from '../format.js';
import Icon from './Icon.jsx';

export default function Balance({ amount }) {
  const { t } = useHisaab();
  const text = money(Math.abs(amount));
  return (
    <span title={direction(amount, t)} className={`flex items-center gap-1 font-bold ${text.length > 8 ? 'text-base' : 'text-[19px]'} ${amount < 0 ? 'text-owed' : ''}`}>
      {amount !== 0 && <Icon name={amount > 0 ? 'give' : 'take'} bold className="size-4.5" />}
      {text}
    </span>
  );
}
