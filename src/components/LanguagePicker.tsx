import { Check } from "lucide-react";
import { htmlLang, LANGUAGES, type LanguageCode } from "@/lib/languages";

type LanguagePickerProps = {
  chosen: LanguageCode[];
  /** Gets the tapped language, which may be one already chosen. */
  onPick: (code: LanguageCode) => void;
  exclude?: LanguageCode[];
  /** Several languages can be chosen, rather than one. */
  multiple?: boolean;
};

/** A grid of language tiles, each greeting the child in its own script. */
export function LanguagePicker({ chosen, onPick, exclude = [], multiple = false }: LanguagePickerProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3" role={multiple ? "group" : "radiogroup"} aria-label="Language">
      {LANGUAGES.filter(({ code }) => !exclude.includes(code)).map(({ code, color, hello, name }, index) => {
        const selected = chosen.includes(code);
        return (
          <button
            key={code}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={selected}
            onClick={() => onPick(code)}
            style={{ color: selected ? "#fff" : color, backgroundColor: selected ? color : "#fff", animationDelay: `${index * 30}ms` }}
            className={`relative min-h-20 rounded-2xl p-3.5 text-left transition duration-300 ease-glide animate-rise hover:-translate-y-0.5 active:scale-[0.97] ${
              selected ? "shadow-lift" : "ring-1 ring-inset ring-line hover:ring-current"
            }`}
          >
            <span className="block text-xl font-bold sm:text-2xl" lang={htmlLang(code)}>{hello}</span>
            <span className={`text-sm font-medium ${selected ? "text-white" : "text-ink-soft"}`}>{name}</span>
            {selected && <Check size={20} strokeWidth={3} className="absolute top-3 right-3 animate-pop" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
