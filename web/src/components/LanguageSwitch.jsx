import { useHisaab } from '../HisaabContext.jsx';

export default function LanguageSwitch() {
  const { lang, setLang } = useHisaab();
  return (
    <div role="group" aria-label="भाषा / Language" className="flex rounded-full bg-leaf-dark p-0.75">
      {[['hi', 'हिं'], ['en', 'EN']].map(([code, name]) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`press h-11 min-w-14 rounded-full text-[17px] font-semibold ${lang === code ? 'bg-white text-leaf' : 'text-mint'}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
