import { LANGUAGES, LangCode, useLanguage } from "@/context/LanguageContext";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex h-10 shrink-0 items-center rounded-full border border-[#185b78]/20 bg-white px-3 text-xs font-bold shadow-sm transition hover:border-[#185b78]/50">
      <span className="mr-1.5 text-[#185b78]" aria-hidden="true">🌐</span>
      <select
        aria-label="Select language"
        value={lang}
        onChange={(event) => setLang(event.target.value as LangCode)}
        className="cursor-pointer bg-transparent text-[#17262b] outline-none"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label} · {item.native}
          </option>
        ))}
      </select>
    </div>
  );
}
