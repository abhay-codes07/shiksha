import { LANGUAGES, type LanguageCode } from "@/lib/languages";

type LanguagePickerProps = {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  exclude?: LanguageCode;
};

/** A grid of language tiles, each greeting the child in its own script. */
export function LanguagePicker({ value, onChange, exclude }: LanguagePickerProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Language">
      {LANGUAGES.filter((language) => language.code !== exclude).map((language) => {
        const selected = language.code === value;
        return (
          <button
            key={language.code}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(language.code)}
            className={`rounded-2xl border-2 bg-white p-3 text-left transition-transform hover:-translate-y-0.5 ${
              selected ? "scale-[1.03] border-ink shadow-[0_5px_0_var(--color-ink)]" : "border-line"
            }`}
          >
            <span className="block font-display text-2xl font-bold" style={{ color: language.color }}>
              {language.hello}
            </span>
            <span className="text-sm font-semibold text-ink-soft">
              {language.name} · {language.nativeName}
            </span>
          </button>
        );
      })}
    </div>
  );
}
