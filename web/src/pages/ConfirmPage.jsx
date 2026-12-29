// One late entry at a time: is this right? The address has its place in the list, like /confirm/1.
//
// "Right" takes the entry off the list, so the next one gets the same number.
// "Later" keeps it, so the number goes up by one.

import { useState } from 'react';
import { useLocation, useNavigate, useNavigationType, useParams } from 'react-router';
import { confirmEntry } from 'shared/changes.js';
import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack, useLeave } from '../useLeave.js';
import { entryKind, entryValue } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import Face from '../components/Face.jsx';
import GoBack from '../components/GoBack.jsx';
import Icon from '../components/Icon.jsx';
import LateLine from '../components/LateLine.jsx';
import Layout from '../components/Layout.jsx';
import SaveButton from '../components/SaveButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function ConfirmPage() {
  const { hisaab } = useHisaab();
  const { number } = useParams();
  const { key } = useLocation(); // new for every card, so every card starts fresh
  return <ConfirmCard key={key} position={Number(number)} list={hisaab.confirm} />;
}

function ConfirmCard({ position, list }) {
  const { hisaab, t } = useHisaab();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { leaving, leave } = useLeave();
  const isNextCard = useNavigationType() === 'REPLACE';
  // Remembered from when the card opened. Once it is saved it is not in the list any more, but it is still flying out.
  const [{ entry, count }] = useState({ entry: list[position - 1], count: list.length });
  if (!entry) return <GoBack />;

  const hasMore = position < count;
  const showNext = (next) => (hasMore ? navigate(`/confirm/${next}`, { replace: true }) : goBack());
  const person = hisaab.people.find((p) => p.name === entry.labourer);

  function later() {
    if (!leaving) leave('animate-fly-back', () => showNext(position + 1));
  }

  return (
    <Layout
      kind="paper"
      pile={hasMore}
      movement={leaving || (isNextCard && 'animate-next-card')}
      side={
        <TitleBar title={t('isRight')}>
          <button type="button" onClick={later} className="press min-h-12 px-1.5 font-semibold text-mint">{t('later')}</button>
        </TitleBar>
      }
      buttons={
        <>
          <BigButton look="outline" onClick={() => navigate(`/entries/${encodeURIComponent(entry.id)}`)}>{t('change')}</BigButton>
          <SaveButton look="white" leaving={leaving} change={() => confirmEntry(entry)} onSaved={() => leave('animate-fly-right', () => showNext(position))}>
            {t('right')}
          </SaveButton>
        </>
      }
    >
      <p className="absolute top-4 right-5 text-soft">{position}/{count}</p>
      <Face face={person?.face ?? 1} left={Boolean(person?.leftOn)} className="size-32 low:size-21 short:size-15" />
      <h2 className="mt-3.5 text-[26px] font-bold wrap-anywhere low:mt-1.5">{entry.labourer}</h2>
      <p className="mt-6 flex items-center gap-2 text-xl font-semibold text-leaf low:mt-2.5 short:mt-1">
        <Icon name={entry.type} />
        {entryKind(entry, t)}
      </p>
      <strong className="text-[clamp(40px,15vw,60px)] leading-tight short:text-[40px]">{entryValue(entry, t)}</strong>
      {entry.note && <p className="text-soft wrap-anywhere">{entry.note}</p>}
      <LateLine entry={entry} />
    </Layout>
  );
}
