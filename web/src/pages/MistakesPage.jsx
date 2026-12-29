// Rows in the CSV files with a mistake, and changes from this phone that the server refused.

import { useHisaab } from '../HisaabContext.jsx';
import { changeText } from '../format.js';
import GoBack from '../components/GoBack.jsx';
import Layout from '../components/Layout.jsx';
import MistakeCard from '../components/MistakeCard.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function MistakesPage() {
  const { hisaab, t, refused, discard } = useHisaab();
  const { bad, people } = hisaab;
  const count = bad.length + refused.length;
  if (count === 0) return <GoBack />;

  return (
    <Layout side={<TitleBar title={`${count} ${t('badRows')}`} />}>
      {refused.length > 0 && <p className="py-1.5 text-soft first-letter:uppercase">{t('refused')}</p>}
      {refused.map((change) => (
        <MistakeCard key={change.id} reason={t('reason')[change.refused]} about={changeText(change, people, t)}>
          <button type="button" onClick={() => discard(change.id)} className="press min-h-12 rounded-full bg-white px-4 font-bold text-mistake">
            {t('discard')}
          </button>
        </MistakeCard>
      ))}
      {bad.length > 0 && <p className="py-1.5 text-soft">{t('notCounted')}</p>}
      {bad.map((row) => (
        <MistakeCard key={row.file + row.line} reason={t('reason')[row.reason]} about={`${row.file}, ${t('line')} ${row.line}: ${row.text}`} />
      ))}
    </Layout>
  );
}
