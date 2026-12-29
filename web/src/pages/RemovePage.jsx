// Has this labourer left the job? Removing only writes their last day. No entry is deleted.
// Wages stop after that day, so what is owed changes with the day he picks.

import { useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router';
import { removeLabourer } from 'shared/changes.js';
import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack, useLeave } from '../useLeave.js';
import { dayBefore, direction, money, personAddress } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import DayPicker from '../components/DayPicker.jsx';
import Face from '../components/Face.jsx';
import Heard from '../components/Heard.jsx';
import Layout from '../components/Layout.jsx';
import SaveButton from '../components/SaveButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function RemovePage() {
  const { hisaab, t, tryOut } = useHisaab();
  const { name } = useParams();
  const { state: voice } = useLocation(); // what the app heard, if he said it
  const { leaving, leave } = useLeave();
  const goBack = useGoBack();
  // Remembered from when the page opened, so it does not change while it is leaving.
  const [person] = useState(() => hisaab.people.find((p) => p.name === name && !p.leftOn));
  const [lastDay, setLastDay] = useState(dayBefore(0));
  if (!person) return <Navigate to={personAddress(name)} replace />;

  const after = tryOut(removeLabourer(name, lastDay)).people.find((p) => p.name === name);
  const { balance } = after ?? person; // not there while the year he types is too long to be a date
  return (
    <Layout
      kind="paper"
      movement={leaving}
      side={<TitleBar />}
      buttons={
        <>
          <BigButton look="outline" onClick={goBack}>{t('keep')}</BigButton>
          <SaveButton look="danger" icon={null} disabled={!lastDay} leaving={leaving} change={() => removeLabourer(name, lastDay)} onSaved={() => leave('animate-card-down', goBack)}>
            {t('remove')}
          </SaveButton>
        </>
      }
    >
      {voice?.heard && <div className="mb-4 w-full short:mb-2"><Heard voice={voice} /></div>}
      <Face face={person.face} left className="size-32 animate-turn-grey low:size-21 short:size-15" />
      <h2 className="mt-3.5 text-[26px] font-bold wrap-anywhere low:mt-1.5">{name}</h2>
      <strong className="mt-6 text-4xl low:mt-2.5">{t('leftJob')}</strong>
      <p className="mt-1 text-soft">{t('entriesStay')}</p>
      <p className="mt-6 pb-2 text-soft low:mt-2.5">{t('lastDay')}</p>
      <div className="w-full max-w-100">
        <DayPicker label={t('lastDay')} day={lastDay} onChange={setLastDay} />
      </div>
      <p className="mt-6 text-[22px] font-bold low:mt-2.5">
        {direction(balance, t)} {balance !== 0 && money(Math.abs(balance))}
      </p>
      {lastDay === dayBefore(0) && <p className="text-soft">{t('atNight')}</p>}
      {balance !== 0 && <p className="text-soft">{t('staysGrey')}</p>}
    </Layout>
  );
}
