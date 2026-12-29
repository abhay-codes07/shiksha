"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { AVATARS } from "@/content/art";
import { useProfile } from "@/hooks/useStore";
import { getLanguage, htmlLang, type LanguageCode } from "@/lib/languages";
import { LanguagePicker } from "./LanguagePicker";
import { LetterField, Mascot } from "./motion";
import { Art, Button, Segments } from "./ui";

const QUESTIONS = [
  <>Namaste! I am Mitthu.<br />What is your name?</>,
  "Which language do you speak at home?",
  "Which languages shall we learn together?",
];

/** Three small questions: who are you, what do you speak, what will you learn. */
export function Onboarding() {
  const { saveProfile } = useProfile();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [homeLanguage, setHomeLanguage] = useState<LanguageCode>("en-IN");
  const [picked, setPicked] = useState<LanguageCode[]>([]);
  // A language picked to learn may since have become the one spoken at home.
  const learnLanguages = picked.filter((code) => code !== homeLanguage);

  const canContinue = [name.trim() !== "", true, learnLanguages.length > 0][step];
  // The stage takes on the letters and colour of the language being picked. Before that, one letter from each of eight scripts.
  const language = step === 0 ? null : getLanguage(step === 1 ? homeLanguage : learnLanguages.at(-1) ?? homeLanguage);

  function next() {
    if (step < 2) setStep(step + 1);
    else saveProfile({ name: name.trim(), avatar, homeLanguage, learnLanguages, learnLanguage: learnLanguages[0] });
  }

  const pick = (code: LanguageCode) =>
    setPicked(learnLanguages.includes(code) ? learnLanguages.filter((other) => other !== code) : [...learnLanguages, code]);

  return (
    <main
      className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[5fr_7fr] lg:grid-rows-1"
      style={{ "--accent": language?.color ?? "#3F4ED8" } as CSSProperties}
    >
      <section className="stage relative flex min-h-56 flex-col items-center justify-end overflow-hidden px-6 pt-6 lg:min-h-dvh lg:justify-between lg:p-12">
        <LetterField key={language?.code} letters={language?.letters ?? "अ ক அ ಅ అ മ ગ ਅ"} />
        <p className="relative hidden self-start text-3xl font-extrabold lg:block"><span lang="hi">शिक्षा</span> Shiksha</p>
        <Mascot mood="cheer" size={300} className="relative -mb-6 h-44 w-44 lg:mb-0 lg:h-72 lg:w-72" />
        <div className="relative hidden self-start lg:block">
          <p key={language?.code} className="text-6xl font-extrabold animate-rise" lang={language ? htmlLang(language.code) : "hi"}>
            {language?.hello ?? "नमस्ते"}
          </p>
          <p className="mt-3 max-w-sm text-xl text-white/85">Learn India’s languages by speaking them.</p>
        </div>
      </section>

      <section className="relative -mt-5 flex flex-col items-center rounded-t-[1.75rem] bg-canvas px-5 pt-7 pb-6 lg:mt-0 lg:justify-center lg:rounded-none lg:p-12">
        <div className="flex w-full max-w-xl flex-1 flex-col lg:flex-none">
          <div className="mb-6 flex gap-2" role="progressbar" aria-label="Getting started" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
            <Segments total={3} reached={step} />
          </div>

          <div key={step} className="flex flex-1 flex-col gap-6 animate-next lg:flex-none">
            <h1 className="text-3xl font-extrabold sm:text-4xl">{QUESTIONS[step]}</h1>
            {step === 0 && (
              <>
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
            {step === 1 && <LanguagePicker chosen={[homeLanguage]} onPick={setHomeLanguage} />}
            {step === 2 && (
              <>
                <p className="-mt-3 text-lg text-ink-soft">Pick one or more. You can switch any time.</p>
                <LanguagePicker multiple chosen={learnLanguages} onPick={pick} exclude={[homeLanguage]} />
              </>
            )}
          </div>

          <div className="sticky bottom-0 mt-6 flex items-center gap-3 bg-canvas py-3">
            {step > 0 && (
              <Button variant="outline" size="lg" onClick={() => setStep(step - 1)} aria-label="Back"><ArrowLeft aria-hidden /></Button>
            )}
            <Button size="lg" onClick={next} disabled={!canContinue} className="flex-1">
              {step === 2 ? "Let’s go!" : "Next"} <ArrowRight aria-hidden />
            </Button>
          </div>
          <p className="text-sm text-ink-soft">No sign-up. Your name and stars stay on this device.</p>
        </div>
      </section>
    </main>
  );
}
