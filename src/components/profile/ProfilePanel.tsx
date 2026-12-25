"use client";

import { LanguagePicker } from "@/components/onboarding/LanguagePicker";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useProfile } from "@/hooks/useProfile";
import { useProgress } from "@/hooks/useProgress";

const BADGES = [
  { emoji: "🌱", title: "First steps", need: "Earn 5 stars", earned: (stars: number) => stars >= 5 },
  { emoji: "🚀", title: "Rising star", need: "Earn 25 stars", earned: (stars: number) => stars >= 25 },
  { emoji: "🏆", title: "Language champ", need: "Earn 100 stars", earned: (stars: number) => stars >= 100 },
];

/** Change the language being learnt, see badges, or start afresh. */
export function ProfilePanel() {
  const { profile, saveProfile, resetProfile } = useProfile();
  const { progress, resetProgress } = useProgress();

  function startOver() {
    if (!window.confirm("Erase your name, stars and progress from this device?")) return;
    resetProgress();
    resetProfile();
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-extrabold">
        {profile.avatar} {profile.name}
      </h1>

      <Card className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">My badges</h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          {BADGES.map((badge) => {
            const earned = badge.earned(progress.stars);
            return (
              <div key={badge.title} className={earned ? "" : "opacity-40 grayscale"}>
                <p className="text-5xl" aria-hidden>
                  {badge.emoji}
                </p>
                <p className="font-display font-bold">{badge.title}</p>
                <p className="text-sm text-ink-soft">{earned ? "Earned!" : badge.need}</p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">I am learning</h2>
        <LanguagePicker
          value={profile.learnLanguage}
          exclude={profile.homeLanguage}
          onChange={(learnLanguage) => saveProfile({ ...profile, learnLanguage })}
        />
      </Card>

      <Card className="flex flex-col gap-2">
        <h2 className="text-xl font-extrabold">For grown-ups</h2>
        <p className="text-ink-soft">
          Shiksha has no accounts, ads or tracking. The name, stars and progress are saved only in
          this browser. Voice clips are sent to Sarvam AI to be turned into text and are not stored
          by Shiksha.
        </p>
        <Button variant="white" className="self-start" onClick={startOver}>
          Erase everything and start over
        </Button>
      </Card>
    </div>
  );
}
