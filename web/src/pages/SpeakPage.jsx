// He says one thing, sees his words appear, and the card it belongs to opens filled in.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useHisaab } from '../HisaabContext.jsx';
import { useVoice } from '../useVoice.js';
import { personAddress } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import Dots from '../components/Dots.jsx';
import EntrySkeleton from '../components/EntrySkeleton.jsx';
import Icon from '../components/Icon.jsx';
import Layout from '../components/Layout.jsx';
import SoundBars from '../components/SoundBars.jsx';
import SoundRings from '../components/SoundRings.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function SpeakPage() {
  const { t, sync } = useHisaab();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false); // the answer is here and its card is about to open
  const { phase, levels, spoken, words, error, start, stop } = useVoice(openCard);

  useEffect(() => {
    sync(); // while he speaks, so the server knows a labourer who was added offline
    start();
  }, []);

  function openCard(answer) {
    setOpening(true);
    // The card gets the whole answer. This page is replaced, so back goes to home.
    navigate(cardAddress(answer), { replace: true, state: answer });
  }

  if (phase === 'writing' || phase === 'filling' || opening) {
    return (
      <Layout
        kind="card"
        movement="animate-card-up"
        side={<TitleBar title={<span role="status">{phase === 'writing' ? t('writing') : t('filling')}<Dots /></span>} />}
        buttons={<BigButton disabled icon="tick">{t('save')}</BigButton>}
      >
        <EntrySkeleton words={words} />
      </Layout>
    );
  }

  // Nothing to send until a voice was heard, so the button only says "listening" before that.
  const isOn = phase === 'listening';
  const finishButton = spoken
    ? <BigButton look="white" icon="tick" onClick={stop}>{t('finished')}</BigButton>
    : <BigButton look="white" disabled>{isOn ? t('listening') : t('wait')}<Dots /></BigButton>;
  const afterError = (
    <>
      <BigButton look="outline" icon="write" onClick={() => navigate('/new-entry', { replace: true })}>{t('write')}</BigButton>
      <BigButton look="white" icon="mic" onClick={start}>{t('speak')}</BigButton>
    </>
  );
  return (
    <Layout kind="green" side={<TitleBar />} buttons={error ? afterError : finishButton}>
      <div role="status" className="grid min-h-28 place-items-center low:min-h-20 short:min-h-14">
        {error && <p className="max-w-100 text-2xl font-semibold short:text-xl">{t('error')[error]}</p>}
        {!error && words && <p className="max-w-120 text-[26px] leading-snug font-semibold wrap-anywhere low:text-xl">“{words}”</p>}
        {!error && !words && <h1 className="text-[50px] leading-tight font-bold short:text-4xl">{isOn ? t('speakNow') : t('wait')}</h1>}
      </div>
      <SoundRings level={levels.at(-1)} />
      <SoundBars levels={levels} />
      <p className={`mt-2 mb-5 text-base text-mint low:mb-3 short:mt-0 short:mb-1 ${isOn && spoken ? '' : 'invisible'}`}>{t('goesOn')}</p>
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
