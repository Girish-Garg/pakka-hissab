// The hisaab of one labourer: the balance, how it came about, and every entry.
// Someone who left can only be read here, once nothing is owed any more.

import { Navigate, useNavigate, useParams } from 'react-router';
import { useHisaab } from '../HisaabContext.jsx';
import { direction, entryKind, entryValue, money, personAddress, shortDate } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import EntryIcon from '../components/EntryIcon.jsx';
import Face from '../components/Face.jsx';
import Layout from '../components/Layout.jsx';
import ListRow from '../components/ListRow.jsx';
import RoundButton from '../components/RoundButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function PersonPage() {
  const { hisaab, t } = useHisaab();
  const navigate = useNavigate();
  const { name } = useParams();
  const person = hisaab.people.find((p) => p.name === name);
  if (!person) return <Navigate to="/labourers" replace />;

  const { balance, earned, given, leftOn, active } = person;
  const longest = Math.max(earned, given, 1);
  const status = [direction(balance, t), leftOn && `${t('leftOn')} ${shortDate(leftOn)}`].filter(Boolean).join(', ');

  const side = (
    <>
      <TitleBar>
        {!leftOn && <RoundButton icon="leave" label={t('remove')} onClick={() => navigate(`${personAddress(name)}/remove`)} />}
      </TitleBar>
      <div className="flex items-center gap-4.5 px-5 pt-3.5 pb-1.5 wide:flex-col wide:items-start wide:gap-2.5 short:pt-1">
        <Face face={person.face} left={Boolean(leftOn)} className="size-25 short:size-15" />
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold wrap-anywhere">{name}</h1>
          <strong className="text-[clamp(34px,13vw,52px)] leading-tight wide:text-[clamp(34px,5vw,52px)]">{money(Math.abs(balance))}</strong>
          <p className="text-mint">{status}</p>
        </div>
      </div>
    </>
  );
  const write = (
    <BigButton icon="write" onClick={() => navigate('/new-entry', { state: { fields: { labourer: name } } })}>{t('write')}</BigButton>
  );

  return (
    <Layout side={side} buttons={active && write}>
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3.5 pt-1.5 pb-3 font-semibold">
        <Bar word={t('earned')} amount={earned} longest={longest} colour="bg-leaf" />
        <Bar word={t('given')} amount={given} longest={longest} colour="bg-sage" />
      </div>
      {person.entries.length === 0 && <p className="py-3 text-soft">{t('noEntries')}</p>}
      {person.entries.map((entry) => (
        <ListRow
          key={entry.id}
          picture={<EntryIcon type={entry.type} unsure={entry.confirmFirst} />}
          title={entryKind(entry, t)}
          small={[shortDate(entry.event_date), entry.note].filter(Boolean).join(', ')}
          value={entryValue(entry, t)}
          onClick={active ? () => navigate(`/entries/${encodeURIComponent(entry.id)}`) : undefined}
        />
      ))}
    </Layout>
  );
}

function Bar({ word, amount, longest, colour }) {
  return (
    <>
      <span>{word}</span>
      <span aria-hidden="true" className={`h-4.5 min-w-1 rounded-full ${colour}`} style={{ width: `${(100 * amount) / longest}%` }} />
      <b className="text-right">{money(amount)}</b>
    </>
  );
}
