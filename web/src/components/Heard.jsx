// The sentence the app heard, at the top of a card that voice filled in. He checks it before saving.
// voice is the server's answer. Its card is null if the sentence did not fit any card.

import { useHisaab } from '../HisaabContext.jsx';
import Icon from './Icon.jsx';

export default function Heard({ voice }) {
  const { t } = useHisaab();
  const note = voice.card === null ? t('notUnderstood') : voice.moreThanOne && t('moreThanOne');
  return (
    <div className="flex w-full items-start gap-2.5 rounded-[18px] bg-leaf-pale px-3.5 py-3 text-left">
      <Icon name="mic" className="size-6 text-leaf" />
      <p className="min-w-0 flex-1 wrap-anywhere">
        <span className="sr-only">{t('heard')}: </span>“{voice.heard}”
        {note && <strong className="mt-1.5 block text-base">{note}</strong>}
      </p>
    </div>
  );
}
