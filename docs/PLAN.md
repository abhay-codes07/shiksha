# Build plan

The hackathon runs 25–30 December. Judges decide 90% of the score; the remaining 10% is a
leaderboard that rewards real Sarvam product usage and commits on separate days
(see [RESEARCH.md](RESEARCH.md)).

## The idea in one line

A child picks the language they speak at home and the one they want to learn, then learns by
listening and speaking — with a talking parrot, not a textbook.

## What makes it worth a judge's time

1. **Voice first.** Every activity is hear-it, say-it. Reading is support, not the gate.
2. **Any Indian language to any other.** Most apps teach through English. Shiksha teaches
   through the home language: 11 languages, 110 pairs, no per-language content.
3. **Five Sarvam products doing real work** — Saaras, Bulbul, Mayura, transliteration and
   Sarvam-105B — each on the main path, none bolted on.
4. **One environment variable to deploy.** No database, no auth provider, no queue.
5. **Nothing to leak.** No accounts and no stored audio.

## Day by day

| Day | Goal | Status |
|---|---|---|
| **Dec 25** | Research, architecture, design system, all five activities working end to end, README | ✅ Done |
| **Dec 26** | Test with a real Sarvam key in all 11 languages. Tune prompts, speech pace and scoring thresholds. Fix whatever real audio breaks. | ⬜ |
| **Dec 27** | Read-along stories: highlight each word as it is spoken, using Saaras word timestamps. | ⬜ |
| **Dec 28** | "Snap your textbook": photograph a page, extract it with Sarvam Vision, turn it into a lesson. | ⬜ |
| **Dec 29** | Polish: sounds, empty and error states, phone and tablet testing, a per-visitor rate limit. Record the demo video. | ⬜ |
| **Dec 30** | Deploy, make the repo public, submit before the deadline. | ⬜ |

## Before submitting

- [ ] Add a Sarvam API key and run through every screen in at least three languages
- [ ] Send a first progress update (earlier updates win leaderboard ties)
- [ ] Make the repository public — the leaderboard only reads public repos
- [ ] Deploy to Vercel and test the live link on a phone
- [ ] Record a two-minute demo with a real child's voice, if possible
- [ ] Check Discord for the final submission format

## Known limits today

- The Sarvam calls are written against the official SDK's types and Sarvam's documentation but
  have **not yet been run with a real API key**.
- Speech recognition accuracy on young children's voices is unknown until tested.
- There is no per-visitor rate limit, so a public deployment can be made to spend credits.
- Translating single words without context can occasionally pick the wrong sense.
