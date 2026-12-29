// Everyone who ever worked here: first those who still do, then those who left.

import { useNavigate } from 'react-router';
import { useHisaab } from '../HisaabContext.jsx';
import { personAddress, shortDate } from '../format.js';
import Balance from '../components/Balance.jsx';
import BigButton from '../components/BigButton.jsx';
import Face from '../components/Face.jsx';
import Layout from '../components/Layout.jsx';
import ListRow from '../components/ListRow.jsx';
import TitleBar from '../components/TitleBar.jsx';

export default function LabourersPage() {
  const { hisaab, t } = useHisaab();
  const navigate = useNavigate();
  const here = hisaab.people.filter((p) => !p.leftOn);
  const left = hisaab.people.filter((p) => p.leftOn);

  const row = (person) => (
    <ListRow
      key={person.name}
      picture={<Face face={person.face} left={Boolean(person.leftOn)} />}
      title={person.name}
      small={person.leftOn && `${t('leftOn')} ${shortDate(person.leftOn)}`}
      value={<Balance amount={person.balance} />}
      onClick={() => navigate(personAddress(person.name))}
    />
  );

  return (
    <Layout
      side={<TitleBar title={t('all')} />}
      buttons={<BigButton icon="plus" onClick={() => navigate('/new-labourer')}>{t('addPerson')}</BigButton>}
    >
      {here.length === 0 && <p className="py-3 text-soft">{t('nobody')}</p>}
      {here.map(row)}
      {left.length > 0 && <h2 className="mt-3.5 text-soft">{t('leftGroup')}</h2>}
      {left.map(row)}
    </Layout>
  );
}
