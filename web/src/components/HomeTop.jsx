// The green part of the home page: name of the app, language, and the total.
// The loading page uses it too, with a grey shape instead of the total.

import { useHisaab } from '../HisaabContext.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';

export default function HomeTop({ total, children }) {
  const { t } = useHisaab();
  return (
    <>
      <header className="flex min-h-17 items-center justify-between gap-3.5 px-5 pt-4.5 short:min-h-14 short:pt-2.5">
        <h1 className="flex-1 text-[23px] font-bold short:text-xl">{t('app')}</h1>
        <LanguageSwitch />
      </header>
      <div className="px-5 pt-5.5 pb-2 short:pt-3">
        <p className="text-mint">{t('total')}</p>
        <strong className="mt-2 block text-[clamp(40px,17vw,66px)] leading-none font-bold wide:text-[clamp(40px,6vw,66px)]">{total}</strong>
        {children}
      </div>
    </>
  );
}
