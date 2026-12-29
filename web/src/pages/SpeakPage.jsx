// He says one thing, and the card it belongs to opens filled in.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useHisaab } from '../HisaabContext.jsx';
import { useVoice } from '../useVoice.js';
import { personAddress } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import EntrySkeleton from '../components/EntrySkeleton.jsx';
import Icon from '../components/Icon.jsx';
import Layout from '../components/Layout.jsx';
import SoundRings from '../components/SoundRings.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function SpeakPage() {
  const { t, sync } = useHisaab();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false); // the answer is here and its card is about to open
  const { phase, level, error, start, stop } = useVoice(openCard);

  useEffect(() => {
    sync(); // while he speaks, so the server knows a labourer who was added offline
    start();
  }, []);

  function openCard(answer) {
    setOpening(true);
    // The card gets the whole answer. This page is replaced, so back goes to home.
    navigate(cardAddress(answer), { replace: true, state: answer });
  }

  if (phase === 'working' || opening) {
    return (
      <Layout
        kind="card"
        movement="animate-card-up"
        side={<TitleBar title={t('wait')} />}
        buttons={<BigButton disabled icon="tick">{t('save')}</BigButton>}
      >
        <EntrySkeleton />
      </Layout>
    );
  }

  const doneButton = <BigButton look="white" icon="tick" disabled={phase === 'idle'} onClick={stop}>{t('done')}</BigButton>;
  const afterError = (
    <>
      <BigButton look="outline" icon="write" onClick={() => navigate('/new-entry', { replace: true })}>{t('write')}</BigButton>
      <BigButton look="white" icon="mic" onClick={start}>{t('speak')}</BigButton>
    </>
  );
  return (
    <Layout kind="green" side={<TitleBar />} buttons={error ? afterError : doneButton}>
      <div role="status" className="grid min-h-28 place-items-center low:min-h-20 short:min-h-14">
        {error
          ? <p className="max-w-100 text-2xl font-semibold short:text-xl">{t('error')[error]}</p>
          : <h1 className="text-[50px] leading-tight font-bold short:text-4xl">{phase === 'idle' ? t('wait') : t('speakNow')}</h1>}
      </div>
      <SoundRings level={level} />
      <div className="grid w-full max-w-120 grid-cols-3">
        <Hint icon="person" word={t('who')} />
        <Hint icon="rupee" word={t('howMuch')} />
        <Hint icon="calendar" word={t('when')} />
      </div>
    </Layout>
  );
}

function cardAddress({ card, fields }) {
  if (card === 'labourer') return '/new-labourer';
  if (card !== 'remove') return '/new-entry';
  return fields.labourer ? `${personAddress(fields.labourer)}/remove` : '/labourers';
}

function Hint({ icon, word }) {
  return (
    <span className="flex flex-col items-center gap-2 text-[19px] short:gap-1">
      <Icon name={icon} className="size-8.5 text-mint short:size-6" />
      {word}
    </span>
  );
}
