# Research notes

Findings from a multi-source research pass on 25 December 2026. Each claim below was checked
against its source by three independent verifiers; anything that did not survive is listed under
"Not verified" rather than quietly used.

## The hackathon

Source: <https://sarvam.ai/year-end-hackathon>

- Online, 25–30 December, solo or teams of up to four, building with Sarvam products.
- **Scoring: 90% judges' review, 10% leaderboard.** Judges pick the track winners.
- **The leaderboard reads public GitHub repos.** It checks which Sarvam products the code
  actually uses and on how many days commits were made. A private repo earns no leaderboard
  points.
- Leaderboard ties are broken by who sent their first progress update earlier.
- Submission details are to be shared on Discord before 30 December.
- Registration (through Luma) was already closed when checked.

**What this means for Shiksha:** use several Sarvam products in real code paths, commit on each
remaining day, send a progress update early, and make the repo public before submitting.

## Sarvam's current models

Sources: <https://docs.sarvam.ai/api/api-guides-tutorials/models>,
<https://docs.sarvam.ai/api/changelog.md>, <https://docs.sarvam.ai/api/getting-started/pricing>,
<https://docs.sarvam.ai/api/getting-started/ratelimits>

| Product | Current model | Notes that shaped the design |
|---|---|---|
| Speech to text | `saaras:v4` | 23 languages, auto language detection, REST clips up to 30 seconds, word-level timestamps. `saaras:v3` is legacy. |
| Text to speech | `bulbul:v4-flash` | 11 languages only — this sets Shiksha's language list. Must be requested explicitly; the API still defaults to v3. |
| Translation | `mayura:v1` | 10 Indian languages plus English, conversational. `sarvam-translate:v1` covers 22 languages but is formal-only. |
| Transliteration, language ID | — | Share the translation rate limit (60 requests a minute). |
| Chat | `sarvam-105b` | OpenAI-compatible. **Sarvam-M has been removed.** |

- Sarvam offers **no pronunciation-scoring API**, so the score is built by comparing the
  transcript with the expected text.
- Free credits of ₹100 on signup; speech to text ₹0.49 a minute, Bulbul v4 Flash ₹2 per 1,000
  characters. Running out of credits returns HTTP 402, which is different from a 429 rate limit —
  the app reports the two separately.
- Rate limits on pay-as-you-go (150 a minute for speech, 60 for translation and chat) are enough
  for a demo. Translation is the tightest, so lessons are translated in small batches and cached.

## Competitors

- **Google Read Along** (launched in India as Bolo, 2019) is a speech-based reading tutor for
  children. Google reported that 64% of children in its Indian pilot improved their reading
  level — a first-party figure, not a peer-reviewed one. It supports the premise that speaking
  aloud to a patient listener helps children. It is a reading-fluency tool rather than a
  conversational app for learning a second Indian language.

## Not verified

The research did **not** produce verified findings on these, so the project makes no claims
about them:

- The names and number of hackathon tracks, the judges' rubric, the prizes, and past winners.
- NEP 2020 multilingual-education alignment.
- What India's DPDP Act requires for children's data. Shiksha's approach is to avoid the
  question as far as possible by collecting nothing: no accounts, no stored audio, no tracking.
  This is a design choice, not legal advice.
- How accurate Saaras is on young children's voices. This needs testing with real children.
