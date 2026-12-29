// One labourer on the home page: face, name and balance.

import { useNavigate } from 'react-router';
import { personAddress } from '../format.js';
import Balance from './Balance.jsx';
import Face from './Face.jsx';

const STEP = 40; // milliseconds between two faces
const MOST_STEPS = 8; // so nobody waits when there are many

export default function PersonTile({ person, position }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(personAddress(person.name))}
      className="press flex animate-pop flex-col items-center gap-1"
      style={{ animationDelay: `${Math.min(position, MOST_STEPS) * STEP}ms` }}
    >
      <Face face={person.face} left={Boolean(person.leftOn)} unsure={person.entries.some((e) => e.confirmFirst)} className="size-21.5" />
      <span className="mt-1 max-w-full wrap-anywhere">{person.name}</span>
      <Balance amount={person.balance} />
    </button>
  );
}
