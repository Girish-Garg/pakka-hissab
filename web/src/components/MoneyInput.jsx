// A big ₹ number. It gives back only digits and a dot, so 1,000 becomes 1000.

export default function MoneyInput({ label, value, onChange, className = 'justify-center text-6xl' }) {
  return (
    <label className={`flex items-center font-bold ${className}`}>
      ₹
      <input
        aria-label={label}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        size={Math.max(1, value.length)}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^\d.]/g, ''))}
        className="h-18 max-w-[80%] min-w-[1ch] field-sizing-content placeholder:text-[#7c8a83] focus-visible:shadow-[0_3px_0_var(--color-leaf)] focus-visible:outline-none low:h-16"
      />
    </label>
  );
}
