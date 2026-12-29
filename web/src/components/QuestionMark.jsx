import { useHisaab } from '../HisaabContext.jsx';

export default function QuestionMark() {
  const { t } = useHisaab();
  return (
    <span
      role="img"
      aria-label={t('unsure')}
      className="absolute -right-1.5 -bottom-1 grid size-7.5 place-items-center rounded-full border-3 border-white bg-doubt text-[17px] font-extrabold text-ink"
    >
      ?
    </span>
  );
}
