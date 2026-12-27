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
   through the home language: 11 languages, 110 pairs, from one checked word list.
3. **Five Sarvam products doing real work** — Saaras, Bulbul, Mayura, Sarvam Vision and
   Sarvam-105B — each on the main path, none bolted on.
4. **One environment variable to deploy.** No user database, no auth provider, no queue. Redis is
   optional, for stricter rate limits on a public link.
5. **Nothing to leak.** No accounts and no audio or photos kept by Shiksha.

## Day by day

| Day | Goal | Status |
|---|---|---|
| **Dec 25** | Research, architecture, design system, all five activities working end to end, README | ✅ Done |
| **Dec 26** | Test with a real Sarvam key in all 11 languages. Tune prompts, speech pace and scoring thresholds. Fix whatever real audio breaks. | ⬜ |
| **Dec 27** | Read-along stories: each word lights up as it is spoken. New design: 3D pictures, one typeface for every script, motion throughout. | ✅ Done |
| **Dec 28** | "Snap your textbook": photograph a page, read it with Sarvam Vision, turn it into a read-along and word practice. Fixed lesson words, rule-based readings, and a checker for everything AI writes. | ✅ Done |
| **Dec 29** | Polish: sounds, empty and error states, phone and tablet testing. (Rate limits: done early, Dec 26.) Record the demo video. | ⬜ |
| **Dec 30** | Deploy, make the repo public, submit before the deadline. | ⬜ |

## Before submitting

- [ ] Add a Sarvam API key and run through every screen in at least three languages
- [ ] Send a first progress update (earlier updates win leaderboard ties)
- [ ] Make the repository public — the leaderboard only reads public repos
- [ ] Deploy to Vercel and test the live link on a phone
- [ ] Connect Upstash Redis, and set the daily limit in `usage.ts` to match the Sarvam balance
- [ ] Record a two-minute demo with a real child's voice, if possible
- [ ] Check Discord for the final submission format

## Known limits today

- The lesson word list and readings have not been reviewed by native speakers.
- A meaning that both models get wrong in the same way is not caught.
- Speech recognition accuracy on young children's voices is unknown until tested.
- Without Redis, usage limits are counted per server, so a public deployment can exceed them.
- Sarvam keeps uploaded pages for up to 45 days by default, and its docs show no way to delete them.
