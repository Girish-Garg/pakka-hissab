import { useNavigate } from 'react-router';
import { useHisaab } from '../HisaabContext.jsx';
import ActionButton from '../components/ActionButton.jsx';
import BigButton from '../components/BigButton.jsx';
import CountBar from '../components/CountBar.jsx';
import CountUp from '../components/CountUp.jsx';
import HomeTop from '../components/HomeTop.jsx';
import Layout from '../components/Layout.jsx';
import PersonTile from '../components/PersonTile.jsx';
import Reveal from '../components/Reveal.jsx';

export default function HomePage() {
  const { hisaab, t, waiting, refused, sendProblem } = useHisaab();
  const navigate = useNavigate();
  const people = hisaab.people.filter((p) => p.active);
  const isEmpty = hisaab.people.length === 0;

  const actions = (
    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-1">
      {people.length > 0 && <ActionButton icon="write" onClick={() => navigate('/new-entry')}>{t('write')}</ActionButton>}
      {people.length > 0 && <ActionButton icon="mic" look="main" onClick={() => navigate('/speak')}>{t('speak')}</ActionButton>}
      <ActionButton icon="people" onClick={() => navigate('/labourers')}>{t('all')}</ActionButton>
    </div>
  );
  const addFirst = <BigButton icon="plus" onClick={() => navigate('/new-labourer')}>{t('addPerson')}</BigButton>;

  return (
    <Layout
      kind="home"
      side={
        <HomeTop total={<CountUp amount={hisaab.total} />}>
          {/* Waiting is normal when the computer is off, so it is small and quiet. */}
          <Reveal open={waiting.length > 0}>
            <p className="pt-3 text-base text-mint">{waiting.length} {t('waiting')}</p>
          </Reveal>
          <Reveal open={Boolean(sendProblem)}>
            <p className="pt-1 text-base">{sendProblem}</p>
          </Reveal>
        </HomeTop>
      }
      buttons={isEmpty ? addFirst : actions}
    >
      <CountBar colour="yellow" count={hisaab.confirm.length} onClick={() => navigate('/confirm/1')}>{t('toConfirm')}</CountBar>
      <CountBar colour="red" count={hisaab.bad.length + refused.length} onClick={() => navigate('/mistakes')}>{t('badRows')}</CountBar>
      {people.length === 0 && <p className="py-3 text-soft">{t('nobody')}</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-x-2 gap-y-6 pt-2 sm:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]">
        {people.map((person, i) => <PersonTile key={person.name} person={person} position={i} />)}
      </div>
    </Layout>
  );
}
