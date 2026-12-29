// The entry card. It opens empty, filled in from what he said, or filled in from a saved entry.

import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { addEntry, correctEntry } from 'shared/changes.js';
import { GIVEN, TYPES } from 'shared/hisaab.js';
import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack, useLeave } from '../useLeave.js';
import { dayBefore } from '../format.js';
import Choices from '../components/Choices.jsx';
import DayPicker from '../components/DayPicker.jsx';
import DayStepper from '../components/DayStepper.jsx';
import FacePicker from '../components/FacePicker.jsx';
import GoBack from '../components/GoBack.jsx';
import Heard from '../components/Heard.jsx';
import Layout from '../components/Layout.jsx';
import MoneyInput from '../components/MoneyInput.jsx';
import OneByOne from '../components/OneByOne.jsx';
import Reveal from '../components/Reveal.jsx';
import RoundButton from '../components/RoundButton.jsx';
import SaveButton from '../components/SaveButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

const MODES = ['cash', 'upi'];

export default function EntryPage() {
  const { hisaab, t } = useHisaab();
  const { id } = useParams(); // only when correcting an entry
  const { state } = useLocation(); // what he said, or the labourer whose page he came from
  const entry = hisaab.people.flatMap((p) => p.entries).find((e) => e.id === id);
  const [card, setCard] = useState(() => (entry ? savedCard(entry) : newCard(state)));
  const { leaving, leave } = useLeave();
  const goBack = useGoBack();
  const navigate = useNavigate();

  // Someone who left is only shown if this entry is theirs.
  const people = hisaab.people.filter((p) => p.active || p.name === card.labourer);
  if (id && !entry) return <GoBack />;
  if (people.length === 0) return <Navigate to="/new-labourer" replace />;

  const set = (field) => (value) => setCard((old) => ({ ...old, [field]: value }));
  const isAbsent = card.type === 'absent';
  const isSpoken = Boolean(state?.heard);
  const isReady = card.labourer && card.type && card.event_date && Number(isAbsent ? card.days : card.amount) > 0;

  // The remove page takes the place of this one, so back from there goes to the list.
  const removeButton = entry && (
    <RoundButton icon="trash" label={t('remove')} onClick={() => navigate(`/entries/${encodeURIComponent(id)}/remove`, { replace: true })} />
  );

  return (
    <Layout
      kind="card"
      movement={leaving || (isSpoken && 'animate-none')}
      side={<TitleBar title={entry ? t('changeEntry') : t('newEntry')}>{removeButton}</TitleBar>}
      buttons={
        <SaveButton
          disabled={!isReady}
          leaving={leaving}
          change={() => (entry ? correctEntry(entry, card) : addEntry(card))}
          onSaved={() => leave('animate-card-down', goBack)}
        >
          {t('save')}
        </SaveButton>
      }
    >
      <OneByOne play={isSpoken}>
        {isSpoken && <Heard voice={state} />}
        <FacePicker
          label={t('who')}
          options={people.map((p) => ({ value: p.name, name: p.name, face: p.face, left: Boolean(p.leftOn) }))}
          chosen={card.labourer}
          onPick={set('labourer')}
        />
        {isAbsent
          ? <DayStepper days={card.days} onChange={set('days')} />
          : <MoneyInput label={t('howMuch')} value={card.amount} onChange={set('amount')} />}
        <Choices label={t('what')} options={TYPES.map((type) => ({ value: type, text: t(type), icon: type }))} chosen={card.type} onPick={set('type')} />
        <div>
          <DayPicker day={card.event_date} onChange={set('event_date')} />
          {state?.dayNotSaid && <p className="pt-2 text-base text-soft">{t('dayNotSaid')}</p>}
          <Reveal open={isAbsent && Number(card.days) > 1}>
            <p className="pt-2 text-base text-soft">{t('firstDay')}</p>
          </Reveal>
          <Reveal open={!card.type || GIVEN.includes(card.type)}>
            <div className="pt-5 low:pt-3">
              <Choices label={t('how')} options={MODES.map((mode) => ({ value: mode, text: t(mode) }))} chosen={card.mode} onPick={set('mode')} />
            </div>
          </Reveal>
        </div>
      </OneByOne>
    </Layout>
  );
}

// Everything on the card is text, like in the CSV.
function savedCard(entry) {
  return { ...entry, days: String(entry.days || 1), amount: String(entry.amount || '') };
}

// fields is what he said, or just the labourer. What he did not say stays blank, except the day.
function newCard(state) {
  const card = { labourer: '', type: '', event_date: '', days: '1', amount: '', mode: '', ...state?.fields, note: state?.heard ?? '' };
  return { ...card, event_date: card.event_date || dayBefore(0) };
}
