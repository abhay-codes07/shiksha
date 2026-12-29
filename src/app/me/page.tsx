"use client";

import { LanguagePicker } from "@/components/LanguagePicker";
import { Art, Button, Card, Page } from "@/components/ui";
import { useProfile, useProgress } from "@/hooks/useStore";
import { toggleLanguage } from "@/lib/learning";
import { eraseEverything } from "@/lib/localStore";

const BADGES = [
  { emoji: "🌱", title: "First steps", stars: 5 },
  { emoji: "🚀", title: "Rising star", stars: 25 },
  { emoji: "🏆", title: "Language champ", stars: 100 },
];

/** Change the languages, see badges, or start afresh. */
export default function ProfilePage() {
  const { profile, saveProfile } = useProfile();
  const { progress } = useProgress();

  function startOver() {
    if (!window.confirm("Erase your name, stars, stories, chats and progress from this device?")) return;
    eraseEverything();
  }

  return (
    <Page>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <span className="rounded-3xl bg-white p-3 shadow-card ring-1 ring-line/70 animate-pop"><Art emoji={profile.avatar} size={72} /></span>
          <h1 className="text-4xl font-extrabold">{profile.name}</h1>
        </div>

        <Card>
          <h2 className="text-xl font-extrabold">My badges</h2>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {BADGES.map(({ emoji, title, stars }, index) => {
              const earned = progress.stars >= stars;
              return (
                <div key={title} className="flex flex-col items-center">
                  <span className={earned ? "animate-star" : "opacity-30 grayscale"} style={{ animationDelay: `${index * 120}ms` }}>
                    <Art emoji={emoji} size={96} className="h-18 w-18 sm:h-24 sm:w-24" />
                  </span>
                  <p className="mt-2 leading-tight font-bold">{title}</p>
                  <span className="mt-2 h-1.5 w-full max-w-28 overflow-hidden rounded-full bg-line" aria-hidden>
                    <span
                      className="block h-full rounded-full bg-accent transition-[width] duration-700"
                      style={{ width: `${Math.min(100, (progress.stars / stars) * 100)}%` }}
                    />
                  </span>
                  <p className="mt-1 text-sm text-ink-soft">{earned ? "Earned!" : `Earn ${stars} stars`}</p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card id="learning" className="flex scroll-mt-4 flex-col gap-4">
          <h2 className="text-xl font-extrabold">I am learning</h2>
          <p className="text-ink-soft">Pick as many as you like. Your stars and words are kept if you take one away.</p>
          <LanguagePicker
            multiple
            chosen={profile.learnLanguages}
            exclude={[profile.homeLanguage]}
            onPick={(code) => saveProfile({ ...profile, ...toggleLanguage(profile, code) })}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-xl font-extrabold">I speak at home</h2>
          <LanguagePicker
            chosen={[profile.homeLanguage]}
            exclude={profile.learnLanguages}
            onPick={(homeLanguage) => saveProfile({ ...profile, homeLanguage })}
          />
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-xl font-extrabold">For grown-ups</h2>
          <p className="max-w-prose text-ink-soft">
            Shiksha has no accounts, ads or tracking. The name, stars, progress, open story or book text,
            and chats with Mitthu are saved only in this browser, and clearing its data erases them. Voice clips are sent to Sarvam AI to be turned into text and are not stored
            by Shiksha.
          </p>
          <p className="max-w-prose text-ink-soft">
            Photos of book pages are also sent to Sarvam AI to be read. Shiksha does not store them,
            but Sarvam may keep them for up to 45 days, so photograph only the page, with no people
            or names in it.
          </p>
          <p className="max-w-prose text-ink-soft">
            Lesson words come from a fixed list, never from live AI. Stories, chats and book pages use
            AI, so two different AI models must agree on what each line means before the meaning is
            shown. This catches most mistakes but not all. If something looks wrong, trust yourself.
          </p>
          <Button variant="outline" className="mt-1 self-start" onClick={startOver}>Erase everything and start over</Button>
        </Card>
      </div>
    </Page>
  );
}
