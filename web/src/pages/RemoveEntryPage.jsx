// Was this entry a mistake? Removing takes it out of the hisaab. Its row stays in data.csv, with the date.

import { useState } from 'react';
import { useParams } from 'react-router';
import { removeEntry } from 'shared/changes.js';
import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack, useLeave } from '../useLeave.js';
import { shortDate } from '../format.js';
import BigButton from '../components/BigButton.jsx';
import EntryDetails from '../components/EntryDetails.jsx';
import GoBack from '../components/GoBack.jsx';
import Layout from '../components/Layout.jsx';
import SaveButton from '../components/SaveButton.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function RemoveEntryPage() {
  const { hisaab, t } = useHisaab();
  const { id } = useParams();
  const { leaving, leave } = useLeave();
  const goBack = useGoBack();
  // Remembered from when the page opened. Once it is removed it is not in the hisaab any more.
  const [entry] = useState(() => hisaab.people.flatMap((p) => p.entries).find((e) => e.id === id));
  if (!entry) return <GoBack />;

  return (
    <Layout
      kind="paper"
      movement={leaving}
      side={<TitleBar title={t('removeEntry')} />}
      buttons={
        <>
          <BigButton look="outline" onClick={goBack}>{t('keep')}</BigButton>
          <SaveButton look="danger" icon={null} leaving={leaving} change={() => removeEntry(entry)} onSaved={() => leave('animate-card-down', goBack)}>
            {t('remove')}
          </SaveButton>
        </>
      }
    >
      <EntryDetails entry={entry}>
        <p className="mt-2 text-xl">{shortDate(entry.event_date)}</p>
      </EntryDetails>
    </Layout>
  );
}
