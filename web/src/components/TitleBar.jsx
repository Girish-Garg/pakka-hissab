// Back button, title, and sometimes one more button on the right.

import { useHisaab } from '../HisaabContext.jsx';
import { useGoBack } from '../useLeave.js';
import RoundButton from './RoundButton.jsx';

export default function TitleBar({ title, children }) {
  const { t } = useHisaab();
  const goBack = useGoBack();
  return (
    <header className="flex min-h-17 items-center gap-3.5 px-5 pt-4.5 short:min-h-14 short:pt-2.5">
      <RoundButton icon="back" label={t('back')} onClick={goBack} />
      <div className="flex-1">{title && <h1 className="text-[23px] font-bold short:text-xl">{title}</h1>}</div>
      {children}
    </header>
  );
}
