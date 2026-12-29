// The large buttons at the bottom. On a wide screen they sit on green, so "main" turns white there.

import Icon from './Icon.jsx';

const LOOKS = {
  main: 'bg-leaf text-white disabled:bg-[#dce5e0] disabled:text-soft wide:bg-white wide:text-leaf wide:disabled:bg-[#2a6854] wide:disabled:text-mint',
  light: 'bg-leaf-pale text-leaf',
  white: 'bg-white text-leaf disabled:bg-[#2a6854] disabled:text-mint',
  outline: 'border-2 border-mint text-white',
  danger: 'bg-white text-mistake',
};

export default function BigButton({ look = 'main', icon, className = '', children, ...rest }) {
  return (
    <button
      type="button"
      className={`press flex min-h-15.5 items-center justify-center gap-2 rounded-full px-3 text-[19px] font-bold disabled:cursor-default short:min-h-13 short:text-[17px] ${LOOKS[look]} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} bold={icon === 'tick' || icon === 'plus'} className="size-6.5 short:hidden" />}
      {children}
    </button>
  );
}
