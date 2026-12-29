// The microphone with two rings around it. They grow with how loud he is. level is 0 to 1.

import Icon from './Icon.jsx';

export default function SoundRings({ level }) {
  const ring = 'absolute rounded-full transition-[scale] duration-150 ease-out';
  return (
    <span aria-hidden="true" className="relative my-4 grid size-56 place-items-center low:my-2 low:size-40 short:my-1 short:size-26">
      <span className={`${ring} inset-0 bg-[#17634d]`} style={{ scale: 0.6 + 0.4 * level }} />
      <span className={`${ring} inset-[14%] bg-[#24805f]`} style={{ scale: 0.72 + 0.28 * level }} />
      <span className="relative grid size-[46%] place-items-center rounded-full bg-white text-leaf">
        <Icon name="mic" className="size-[47%]" />
      </span>
    </span>
  );
}
