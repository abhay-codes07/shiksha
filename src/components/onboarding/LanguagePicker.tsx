import { Check } from "lucide-react";
import { htmlLang, LANGUAGES, type LanguageCode } from "@/lib/languages";

type LanguagePickerProps = {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  exclude?: LanguageCode;
};

/** A grid of language tiles, each greeting the child in its own script. */
export function LanguagePicker({ value, onChange, exclude }: LanguagePickerProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Language">
      {LANGUAGES.filter((language) => language.code !== exclude).map((language, index) => {
        const selected = language.code === value;
        return (
          <button
            key={language.code}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(language.code)}
            style={{ color: selected ? "#fff" : language.color, backgroundColor: selected ? language.color : "#fff", animationDelay: `${index * 30}ms` }}
            className={`relative min-h-20 rounded-2xl p-3.5 text-left transition duration-300 ease-glide animate-rise hover:-translate-y-0.5 active:scale-[0.97] ${
              selected ? "shadow-lift" : "ring-1 ring-inset ring-line hover:ring-current"
            }`}
          >
            <span className="block text-xl font-bold sm:text-2xl" lang={htmlLang(language.code)}>
              {language.hello}
            </span>
            <span className={`text-sm font-medium ${selected ? "text-white" : "text-ink-soft"}`}>
              {language.name}
            </span>
            {selected && (
              <Check size={20} strokeWidth={3} className="absolute top-3 right-3 animate-pop" aria-hidden />
            )}
          </button>
        );
      })}
    </div>
  );
}
