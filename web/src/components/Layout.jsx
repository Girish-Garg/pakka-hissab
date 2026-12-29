// The frame of every page: a green side, a white main part, and big buttons.
// Upright, they are stacked. On a wide screen the green side and the buttons go to the left.
//
// kind="list"   a white sheet that fills the page
// kind="home"   the same, but what is on it may use the full width
// kind="card"   a white sheet that is only as tall as it needs to be (for filling something in)
// kind="paper"  one white card in the middle (for answering one question)
// kind="green"  no white at all (for speaking)
//
// movement      a class from motion.css to play instead of the usual way of coming in
// pile          true shows the edge of one more card behind the paper

import { useEffect, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { useHisaab } from '../HisaabContext.jsx';
import Reveal from './Reveal.jsx';

const SHEET = 'flex overflow-y-auto [scrollbar-width:thin] rounded-t-[28px] bg-white p-5 wide:rounded-none wide:rounded-l-[28px] wide:p-6';
const PAPER = 'mx-auto mt-4 mb-2 w-[calc(100%-40px)] max-w-160 rounded-[28px] wide:my-5';
const MAIN = {
  list: `${SHEET} mt-5 wide:mt-0`,
  home: `${SHEET} mt-5 wide:mt-0`,
  card: `${SHEET} mt-5 max-h-[calc(100%-20px)] self-end pb-2 wide:mt-0 wide:max-h-full wide:self-stretch`,
  paper: `${PAPER} flex overflow-y-auto bg-white p-5 text-center low:py-3.5`,
  green: 'flex overflow-y-auto p-5 text-center text-white short:py-2',
};
const INSIDE = {
  list: 'mx-auto max-w-160 gap-3.5',
  home: 'gap-3.5',
  card: 'mx-auto max-w-160 gap-5 low:gap-3',
  paper: 'm-auto items-center',
  green: 'm-auto items-center',
};
const PLACE = 'relative col-start-1 row-start-3 min-h-0 min-w-0 wide:col-start-2 wide:row-span-2 wide:row-start-2';

export default function Layout({ kind = 'list', side, buttons, movement, pile = false, children }) {
  const { message } = useHisaab();
  const comingIn = useComingIn(kind);
  const move = movement || comingIn;
  const buttonsAreWhite = kind !== 'paper' && kind !== 'green'; // then they are one piece with the sheet

  return (
    <div className="grid h-dvh grid-cols-1 grid-rows-[auto_auto_minmax(0,1fr)_auto] overflow-clip wide:grid-cols-[clamp(290px,34%,420px)_minmax(0,1fr)] wide:grid-rows-[auto_minmax(0,1fr)_auto]">
      <div role="alert" className="wide:col-span-2">
        <Reveal open={Boolean(message)}>
          <p className="animate-message bg-mistake px-5 py-3.5 text-white">{message}</p>
        </Reveal>
      </div>
      <div className="min-w-0 text-white">{side}</div>
      {pile && <span aria-hidden="true" className={`${PLACE} ${PAPER} translate-y-2.5 scale-x-94 bg-mint`} />}
      <main className={`${PLACE} ${MAIN[kind]} ${move}`}>
        <div className={`flex w-full flex-col *:shrink-0 ${INSIDE[kind]}`}>{children}</div>
      </main>
      <div className={`row-start-4 min-w-0 wide:col-start-1 wide:row-start-3 ${buttonsAreWhite ? `-mt-px bg-white wide:animate-none wide:bg-transparent ${move}` : ''}`}>
        {buttons && <div className="grid auto-cols-fr grid-flow-col gap-2.5 px-5 pt-3 pb-5 wide:grid-flow-row short:grid-flow-col short:pb-3.5">{buttons}</div>}
      </div>
    </div>
  );
}

let lastVisit = null; // outside the component, so the next page can see it

// Cards come up from the bottom. Other pages come from the right, or from the left when he goes back.
// The first page just appears, also when it takes the place of the loading page.
function useComingIn(kind) {
  const { key } = useLocation(); // different for every visit to a page
  const type = useNavigationType();
  const [comingIn] = useState(() => {
    if (kind === 'card') return 'animate-card-up';
    if (lastVisit === null || lastVisit === key) return '';
    return type === 'POP' ? 'animate-page-back' : 'animate-page-next';
  });
  useEffect(() => {
    lastVisit = key;
  }, [key]);
  return comingIn;
}
