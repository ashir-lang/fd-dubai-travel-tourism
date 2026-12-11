import { LANGUAGES, LangCode, useLanguage } from "@/context/LanguageContext";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center rounded-full border border-[#185b78]/20 bg-white px-2 py-1 text-[11px] font-bold shadow-sm">
      <span className="mr-1 text-[#185b78]" aria-hidden="true">🌐</span>
      <select
        aria-label="Select language"
        value={lang}
        onChange={(event) => setLang(event.target.value as LangCode)}
        className="max-w-[78px] cursor-pointer bg-transparent text-[#17262b] outline-none"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}
