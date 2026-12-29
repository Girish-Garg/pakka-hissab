// Has this labourer left the job? Removing only writes the date. No entry is deleted.

import { useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router';
import { removeLabourer } from 'shared/changes.js';
import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack, useLeave } from '../useLeave.js';
import { direction, money, personAddress } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import Face from '../components/Face.jsx';
import Heard from '../components/Heard.jsx';
import Layout from '../components/Layout.jsx';
import SaveButton from '../components/SaveButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function RemovePage() {
  const { hisaab, t } = useHisaab();
  const { name } = useParams();
  const { state: voice } = useLocation(); // what the app heard, if he said it
  const { leaving, leave } = useLeave();
  const goBack = useGoBack();
  // Remembered from when the page opened, so it does not change while it is leaving.
  const [person] = useState(() => hisaab.people.find((p) => p.name === name && !p.leftOn));
  if (!person) return <Navigate to={personAddress(name)} replace />;

  const { balance } = person;
  return (
    <Layout
      kind="paper"
      movement={leaving}
      side={<TitleBar />}
      buttons={
        <>
          <BigButton look="outline" onClick={goBack}>{t('keep')}</BigButton>
          <SaveButton look="danger" icon={null} leaving={leaving} change={() => removeLabourer(name)} onSaved={() => leave('animate-card-down', goBack)}>
            {t('remove')}
          </SaveButton>
        </>
      }
    >
      {voice?.heard && <div className="mb-4 w-full short:mb-2"><Heard text={voice.heard} moreThanOne={voice.moreThanOne} /></div>}
      <Face face={person.face} left className="size-32 animate-turn-grey low:size-21 short:size-15" />
      <h2 className="mt-3.5 text-[26px] font-bold wrap-anywhere low:mt-1.5">{name}</h2>
      <strong className="mt-6 text-4xl low:mt-2.5">{t('leftJob')}</strong>
      <p className="mt-1 text-soft">{t('entriesStay')}</p>
      <p className="mt-6 text-[22px] font-bold low:mt-2.5">
        {direction(balance, t)} {balance !== 0 && money(Math.abs(balance))}
      </p>
      {balance !== 0 && <p className="text-soft">{t('staysGrey')}</p>}
    </Layout>
  );
}
