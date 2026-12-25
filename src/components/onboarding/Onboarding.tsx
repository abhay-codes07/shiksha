"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Mascot } from "@/components/ui/Mascot";
import { useProfile } from "@/hooks/useProfile";
import type { LanguageCode } from "@/lib/languages";
import { LanguagePicker } from "./LanguagePicker";

const AVATARS = ["🦁", "🐯", "🐘", "🦚", "🐵", "🦊", "🐼", "🦄"];
const STEPS = 3;

/** Three small questions: who are you, what do you speak, what will you learn. */
export function Onboarding() {
  const { saveProfile } = useProfile();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [homeLanguage, setHomeLanguage] = useState<LanguageCode>("en-IN");
  const [learnLanguage, setLearnLanguage] = useState<LanguageCode>("hi-IN");

  const canContinue = step !== 0 || name.trim().length > 0;
  const isLastStep = step === STEPS - 1;

  function next() {
    if (!isLastStep) return setStep(step + 1);
    saveProfile({ name: name.trim(), avatar, homeLanguage, learnLanguage });
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Mascot mood="cheer" className="animate-float" />

      {step === 0 && (
        <section className="flex w-full flex-col items-center gap-5 animate-pop">
          <h1 className="text-4xl font-extrabold">
            Namaste! I am <span className="text-leaf">Mitthu</span>.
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
            aria-label="Your name"
            className="w-full max-w-sm rounded-2xl border-2 border-line bg-white px-5 py-4 text-center font-display text-2xl font-bold outline-none focus:border-grape"
          />
          <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Pick your animal">
            {AVATARS.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={avatar === option}
                onClick={() => setAvatar(option)}
                className={`rounded-2xl border-2 p-2 text-4xl transition-transform hover:scale-110 ${
                  avatar === option ? "border-grape bg-white" : "border-transparent"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="flex w-full flex-col items-center gap-5 animate-pop">
          <h1 className="text-4xl font-extrabold">Which language do you speak at home?</h1>
          <LanguagePicker value={homeLanguage} onChange={setHomeLanguage} />
        </section>
      )}

      {step === 2 && (
        <section className="flex w-full flex-col items-center gap-5 animate-pop">
          <h1 className="text-4xl font-extrabold">Which language shall we learn together?</h1>
          <LanguagePicker value={learnLanguage} onChange={setLearnLanguage} exclude={homeLanguage} />
        </section>
      )}

      <div className="flex items-center gap-3">
        {step > 0 && (
          <Button variant="white" size="lg" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        <Button
          size="lg"
          onClick={next}
          disabled={!canContinue || (isLastStep && learnLanguage === homeLanguage)}
        >
          {isLastStep ? "Let's go! 🚀" : "Next"}
        </Button>
      </div>

      <p className="text-sm text-ink-soft">
        Step {step + 1} of {STEPS} · No sign-up. Your name and stars stay on this device.
      </p>
    </main>
  );
}
