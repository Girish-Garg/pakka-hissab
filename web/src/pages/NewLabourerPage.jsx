import { useState } from 'react';
import { useLocation } from 'react-router';
import { addLabourer } from 'shared/changes.js';
import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack, useLeave } from '../useLeave.js';
import { dayBefore } from '../format.js';
import DayPicker from '../components/DayPicker.jsx';
import FacePicker from '../components/FacePicker.jsx';
import Heard from '../components/Heard.jsx';
import Layout from '../components/Layout.jsx';
import MoneyInput from '../components/MoneyInput.jsx';
import OneByOne from '../components/OneByOne.jsx';
import SaveButton from '../components/SaveButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

const FACES = ['1', '2', '3', '4', '5', '6'].map((number) => ({ value: number, face: number }));

export default function NewLabourerPage() {
  const { t } = useHisaab();
  const { state: voice } = useLocation(); // what he said, if this card was opened by voice
  const [card, setCard] = useState({ labourer: '', wage: '', face: '1', joined_on: dayBefore(0), ...voice?.fields });
  const { leaving, leave } = useLeave();
  const goBack = useGoBack();
  const set = (field) => (value) => setCard((old) => ({ ...old, [field]: value }));
  const isReady = card.labourer.trim() && Number(card.wage) > 0 && card.joined_on;

  return (
    <Layout
      kind="card"
      movement={leaving || (voice?.heard && 'animate-none')}
      side={<TitleBar title={t('addPerson')} />}
      buttons={
        <SaveButton disabled={!isReady} leaving={leaving} change={() => addLabourer(card)} onSaved={() => leave('animate-card-down', goBack)}>
          {t('add')}
        </SaveButton>
      }
    >
      <OneByOne play={Boolean(voice?.heard)}>
        {voice?.heard && <Heard voice={voice} />}
        <FacePicker label={t('pickFace')} options={FACES} chosen={card.face} onPick={set('face')} />
        <label className="block text-soft">
          {t('name')}
          <input
            autoComplete="off"
            value={card.labourer}
            onChange={(event) => set('labourer')(event.target.value)}
            className="block h-13.5 w-full border-b-2 border-leaf text-[28px] font-bold text-ink focus-visible:border-b-4 focus-visible:outline-none"
          />
        </label>
        <div>
          <p className="text-soft">{t('wage')}</p>
          <MoneyInput label={t('wage')} value={card.wage} onChange={set('wage')} className="border-b-2 border-leaf text-[44px]" />
        </div>
        <div>
          <p className="pb-2 text-soft">{t('joinedOn')}</p>
          <DayPicker label={t('joinedOn')} day={card.joined_on} onChange={set('joined_on')} />
        </div>
      </OneByOne>
    </Layout>
  );
}
