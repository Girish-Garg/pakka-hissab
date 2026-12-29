// The hisaab of one labourer: the balance, how it came about, and every entry.
// For someone who left, once nothing is owed any more, old entries can be corrected but no new one added.

import { Navigate, useNavigate, useParams } from 'react-router';
import { today } from 'shared/text.js';
import { useHisaab } from '../HisaabContext.jsx';
import { dayCount, direction, entryKind, entryValue, money, personAddress, shortDate } from '../format.js';
import BigAmount from '../components/BigAmount.jsx';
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

  const { balance, days, absent, wages, earned, given, joinedOn, leftOn, active } = person;
  const longest = Math.max(earned, given, 1);
  const status = [direction(balance, t), leftOn && `${t('leftOn')} ${shortDate(leftOn)}`].filter(Boolean).join(', ');

  const side = (
    <>
      <TitleBar>
        {!leftOn && <RoundButton icon="leave" label={t('remove')} onClick={() => navigate(`${personAddress(name)}/remove`)} />}
      </TitleBar>
      <div className="flex items-center gap-4.5 px-5 pt-3.5 pb-1.5 wide:flex-col wide:items-start wide:gap-2.5 short:pt-1">
        <Face face={person.face} left={Boolean(leftOn)} className="size-25 short:size-15" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 wide:w-full wide:flex-none">
          <h1 className="text-2xl font-semibold wrap-anywhere">{name}</h1>
          <BigAmount text={money(Math.abs(balance))} largest={52} />
          <p className="text-mint">{status}</p>
        </div>
      </div>
    </>
  );
  const newEntry = (fields) => navigate('/new-entry', { state: { fields: { labourer: name, ...fields } } });
  const buttons = (
    <>
      {!leftOn && <BigButton look="light" icon="absent" onClick={() => newEntry({ type: 'absent' })}>{t('absent')}</BigButton>}
      <BigButton icon="write" onClick={() => newEntry()}>{t('write')}</BigButton>
    </>
  );

  // Which days the wages below are for. Today is added when it is over.
  const lastDay = leftOn && leftOn < today() ? shortDate(leftOn) : undefined; // still counting, so up to yesterday
  const period = joinedOn < today() ? t('fromTo')(shortDate(joinedOn), lastDay) : t('atNight');

  return (
    <Layout side={side} buttons={active && buttons}>
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3.5 pt-1.5 pb-3 font-semibold">
        <Bar word={t('earned')} amount={earned} longest={longest} colour="bg-leaf" />
        <Bar word={t('given')} amount={given} longest={longest} colour="bg-sage" />
      </div>
      <ListRow
        picture={<EntryIcon type="work" />}
        title={`${t('work')}, ${dayCount(days, t)}`}
        small={[period, absent > 0 && `${t('absent').toLowerCase()} ${dayCount(absent, t)}`].filter(Boolean).join(', ')}
        value={money(wages)}
      />
      {person.entries.map((entry) => (
        <ListRow
          key={entry.id}
          picture={<EntryIcon type={entry.type} unsure={entry.confirmFirst} />}
          title={entryKind(entry, t)}
          small={[shortDate(entry.event_date), entry.note].filter(Boolean).join(', ')}
          value={entryValue(entry, t)}
          onClick={() => navigate(`/entries/${encodeURIComponent(entry.id)}`)}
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
