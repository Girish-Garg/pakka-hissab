// A round button with its word under it, for the bottom of the home page. The main one is bigger.

import Icon from './Icon.jsx';

const LOOKS = {
  main: 'size-22 bg-leaf text-white shadow-lg low:size-18 short:size-15 wide:bg-white wide:text-leaf',
  small: 'size-14.5 bg-leaf-pale text-leaf short:size-12 wide:bg-leaf-dark wide:text-white',
};

export default function ActionButton({ icon, look = 'small', onClick, children }) {
  return (
    <button type="button" onClick={onClick} className={`press flex flex-col items-center justify-end gap-1.5 font-semibold whitespace-nowrap wide:text-white ${look === 'main' ? 'text-lg text-leaf' : 'text-base'}`}>
      <span className={`grid place-items-center rounded-full ${LOOKS[look]}`}>
        <Icon name={icon} className={look === 'main' ? 'size-10 low:size-8' : 'size-6.5'} />
      </span>
      {children}
    </button>
  );
}
