// One saved entry, big, for the pages that ask one question about it. children is what they show about its date.

import { useHisaab } from '../HisaabContext.jsx';
import { entryKind, entryValue } from '../format.js';
import Face from './Face.jsx';
import Icon from './Icon.jsx';

export default function EntryDetails({ entry, children }) {
  const { hisaab, t } = useHisaab();
  const person = hisaab.people.find((p) => p.name === entry.labourer);
  return (
    <>
      <Face face={person?.face ?? 1} left={Boolean(person?.leftOn)} className="size-32 low:size-21 short:size-15" />
      <h2 className="mt-3.5 text-[26px] font-bold wrap-anywhere low:mt-1.5">{entry.labourer}</h2>
      <p className="mt-6 flex items-center gap-2 text-xl font-semibold text-leaf low:mt-2.5 short:mt-1">
        <Icon name={entry.type} />
        {entryKind(entry, t)}
      </p>
      <strong className="text-[clamp(40px,15vw,60px)] leading-tight short:text-[40px]">{entryValue(entry, t)}</strong>
      {entry.note && <p className="text-soft wrap-anywhere">{entry.note}</p>}
      {children}
    </>
  );
}
