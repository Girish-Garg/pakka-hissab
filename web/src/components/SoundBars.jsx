// The last moments of sound as moving bars, newest on the right. Flat means the app hears nothing.

export default function SoundBars({ levels }) {
  return (
    <span aria-hidden="true" className="flex h-13 items-center gap-1 low:h-10 short:h-8">
      {levels.map((level, i) => (
        <span key={i} className="h-full w-1.5 rounded-full bg-mint transition-[scale] duration-100 ease-linear" style={{ scale: `1 ${0.1 + 0.9 * level}` }} />
      ))}
    </span>
  );
}
