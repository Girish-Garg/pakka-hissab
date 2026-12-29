// Shown while this phone has no copy of the hisaab yet. It looks like the home page, in grey shapes.
// If the hisaab cannot be fetched, it says what to do and lets him try again.

import { useState } from 'react';
import { useHisaab } from '../HisaabContext.jsx';
import BigButton from '../components/BigButton.jsx';
import HomeTop from '../components/HomeTop.jsx';
import Layout from '../components/Layout.jsx';
import Skeleton from '../components/Skeleton.jsx';

export default function LoadingPage() {
  const { t, connected, sendProblem, sync } = useHisaab();
  const [trying, setTrying] = useState(false);
  const [failed, setFailed] = useState(false);
  const problem = sendProblem ?? (connected ? null : t('firstTime'));

  async function tryAgain() {
    setTrying(true);
    setFailed(!(await sync()));
    setTrying(false);
  }

  const button = (
    <BigButton disabled={trying} onClick={tryAgain} className={failed ? 'animate-shake' : ''} onAnimationEnd={() => setFailed(false)}>
      {t('tryAgain')}
    </BigButton>
  );
  return (
    <Layout kind="home" side={<HomeTop total={<Skeleton dark className="h-[1em] w-[4em] rounded-2xl" />} />} buttons={problem ? button : <ButtonShapes />}>
      {problem ? <p role="alert" className="m-auto max-w-95 py-10 text-center text-2xl font-semibold">{problem}</p> : <HomeShapes />}
    </Layout>
  );
}

// On a wide screen the buttons are on the green side, and nothing moves when they appear.
function ButtonShapes() {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-end justify-items-center gap-1 wide:invisible">
      <Skeleton className="mb-6 size-14.5 rounded-full" />
      <Skeleton className="mb-7 size-22 rounded-full low:size-18" />
      <Skeleton className="mb-6 size-14.5 rounded-full" />
    </div>
  );
}

function HomeShapes() {
  return (
    <>
      <Skeleton className="h-16 rounded-[18px]" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-x-2 gap-y-6 pt-2 sm:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="flex flex-col items-center gap-2.5">
            <Skeleton className="size-21.5 rounded-full" />
            <Skeleton className="h-4.5 w-16 rounded-full" />
            <Skeleton className="h-4.5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </>
  );
}
