import Icon from './Icon.jsx';

export default function RoundButton({ icon, label, onClick }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="press grid size-12 shrink-0 place-items-center rounded-full bg-leaf-dark text-white">
      <Icon name={icon} />
    </button>
  );
}
