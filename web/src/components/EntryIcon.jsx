import Icon from './Icon.jsx';
import QuestionMark from './QuestionMark.jsx';

export default function EntryIcon({ type, unsure }) {
  return (
    <span className="relative grid size-14 shrink-0 place-items-center rounded-[18px] bg-leaf-pale text-leaf">
      <Icon name={type} className="size-7" />
      {unsure && <QuestionMark />}
    </span>
  );
}
