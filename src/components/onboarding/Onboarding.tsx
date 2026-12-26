"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Art } from "@/components/ui/Art";
import { Button } from "@/components/ui/Button";
import { LetterField } from "@/components/ui/LetterField";
import { Mascot } from "@/components/ui/Mascot";
import { AVATARS } from "@/content/art";
import { useProfile } from "@/hooks/useProfile";
import { getLanguage, htmlLang, type LanguageCode } from "@/lib/languages";
import { LanguagePicker } from "./LanguagePicker";

const STEPS = 3;
/** One letter from each of eight scripts, before a language has been picked. */
const ALL_SCRIPTS = "अ ক அ ಅ అ മ ગ ਅ";

/** Three small questions: who are you, what do you speak, what will you learn. */
export function Onboarding() {
  const { saveProfile } = useProfile();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [homeLanguage, setHomeLanguage] = useState<LanguageCode>("en-IN");
  const [learnLanguage, setLearnLanguage] = useState<LanguageCode>("hi-IN");

  const sameLanguage = learnLanguage === homeLanguage;
  const canContinue = step === 0 ? name.trim().length > 0 : step === 1 || !sameLanguage;
  const isLastStep = step === STEPS - 1;
  // The stage takes on the letters and colour of the language being picked.
  const language = step === 0 ? null : getLanguage(step === 1 ? homeLanguage : learnLanguage);

  function next() {
    if (!isLastStep) return setStep(step + 1);
    saveProfile({ name: name.trim(), avatar, homeLanguage, learnLanguage });
  }

  return (
    <main
      className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[5fr_7fr] lg:grid-rows-1"
      style={{ "--accent": language?.color ?? "#3F4ED8" } as CSSProperties}
    >
      <section className="stage relative flex min-h-56 flex-col items-center justify-end overflow-hidden px-6 pt-6 lg:min-h-dvh lg:justify-between lg:p-12">
        <LetterField key={language?.code ?? "all"} letters={language?.letters ?? ALL_SCRIPTS} />
        <p className="relative hidden self-start text-3xl font-extrabold lg:block">
          <span lang="hi">शिक्षा</span> Shiksha
        </p>
        <Mascot mood="cheer" size={300} className="relative -mb-6 h-44 w-44 lg:mb-0 lg:h-72 lg:w-72" />
        <div className="relative hidden self-start lg:block">
          <p key={language?.code ?? "all"} className="text-6xl font-extrabold animate-rise" lang={language ? htmlLang(language.code) : "hi"}>
            {language?.hello ?? "नमस्ते"}
          </p>
          <p className="mt-3 max-w-sm text-xl text-white/85">Learn India’s languages by speaking them.</p>
        </div>
      </section>

      <section className="relative -mt-5 flex flex-col items-center rounded-t-[1.75rem] bg-canvas px-5 pt-7 pb-6 lg:mt-0 lg:justify-center lg:rounded-none lg:p-12">
        <div className="flex w-full max-w-xl flex-1 flex-col lg:flex-none">
          <div
            className="mb-6 flex gap-2"
            role="progressbar"
            aria-label="Getting started"
            aria-valuemin={1}
            aria-valuemax={STEPS}
            aria-valuenow={step + 1}
          >
            {Array.from({ length: STEPS }, (_, index) => (
              <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <span
                  className="block h-full origin-left rounded-full bg-accent transition-transform duration-500 ease-glide"
                  style={{ transform: `scaleX(${index <= step ? 1 : 0})` }}
                />
              </span>
            ))}
          </div>

          <div key={step} className="flex flex-1 flex-col gap-6 animate-next lg:flex-none">
            {step === 0 && (
              <>
                <h1 className="text-3xl font-extrabold sm:text-4xl">
                  Namaste! I am Mitthu.
                  <br />
                  What is your name?
                </h1>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && canContinue && next()}
                  placeholder="Type your name"
                  maxLength={20}
                  autoFocus
                  autoComplete="off"
                  aria-label="Your name"
                  className="min-h-16 w-full rounded-2xl bg-white px-5 text-2xl font-bold ring-2 ring-line transition-shadow outline-none ring-inset placeholder:font-medium placeholder:text-ink-soft focus:ring-accent"
                />
                <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8" role="radiogroup" aria-label="Pick your animal">
                  {AVATARS.map((option, index) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={avatar === option}
                      aria-label={option}
                      onClick={() => setAvatar(option)}
                      style={{ animationDelay: `${120 + index * 40}ms` }}
                      className={`flex aspect-square items-center justify-center rounded-2xl bg-white transition duration-300 ease-spring animate-pop hover:-translate-y-1 active:scale-90 ${
                        avatar === option ? "ring-3 ring-accent" : "ring-1 ring-line"
                      }`}
                    >
                      <Art emoji={option} size={52} className="h-4/5 w-4/5 object-contain" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h1 className="text-3xl font-extrabold sm:text-4xl">Which language do you speak at home?</h1>
                <LanguagePicker value={homeLanguage} onChange={setHomeLanguage} />
              </>
            )}

            {step === 2 && (
              <>
                <h1 className="text-3xl font-extrabold sm:text-4xl">Which language shall we learn together?</h1>
                <LanguagePicker value={learnLanguage} onChange={setLearnLanguage} exclude={homeLanguage} />
              </>
            )}
          </div>

          <div className="sticky bottom-0 mt-6 flex items-center gap-3 bg-canvas py-3">
            {step > 0 && (
              <Button variant="outline" size="lg" onClick={() => setStep(step - 1)} aria-label="Back">
                <ArrowLeft aria-hidden />
              </Button>
            )}
            <Button size="lg" onClick={next} disabled={!canContinue} className="flex-1">
              {isLastStep ? "Let’s go!" : "Next"} <ArrowRight aria-hidden />
            </Button>
          </div>
          <p className="text-sm text-ink-soft">No sign-up. Your name and stars stay on this device.</p>
        </div>
      </section>
    </main>
  );
}
