<div align="center">

# शिक्षा · Shiksha

### Learn India's languages by speaking them.

A voice-first playground where children learn an Indian language with word cards,
pronunciation practice, fresh stories and a talking parrot called **Mitthu** —
powered end to end by **[Sarvam AI](https://www.sarvam.ai)**.



![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![Sarvam AI](https://img.shields.io/badge/Sarvam_AI-Saaras_·_Bulbul_·_Mayura_·_105B-ff8a1f)

</div>

<p align="center">
  <img src="docs/screenshots/onboarding.png" width="24%" alt="Choosing one or more languages to learn" />
  <img src="docs/screenshots/home.png" width="24%" alt="Home, with a button for each language being learnt" />
  <img src="docs/screenshots/word-card.png" width="24%" alt="A word card for a Bengali-speaking child learning Hindi, who already knows the word" />
  <img src="docs/screenshots/quiz.png" width="24%" alt="Listening quiz" />
</p>

<p align="center">
  <img src="docs/screenshots/story.png" width="24%" alt="A story read line by line, with stars for reading aloud" />
  <img src="docs/screenshots/chat.png" width="24%" alt="Chat with Mitthu, with his reply explained in Bengali" />
  <img src="docs/screenshots/mitthu-forgot.png" width="24%" alt="Mitthu forgot a word and asks the child to teach him" />
  <img src="docs/screenshots/family-card.png" width="24%" alt="A picture card to send to family" />
</p>

<p align="center"><sub>Real screens for a child who speaks Bengali at home and is learning Hindi. The story and the chat reply came from Sarvam; the progress shown is sample data.</sub></p>

---

## Why Shiksha

India speaks hundreds of languages, and a child often grows up between two or three of them:
one at home, another at school, a third in the neighbourhood. Most language apps teach through
English and through reading. Shiksha starts from the child's **own home language** and teaches
through the **voice** — the way children actually pick up a language.

A child picks the language they speak at home and one or more languages to learn, and switches
between those with one tap on the home screen. From then on every word, story and conversation is
in the new language, with the meaning always one glance away in the language they already know.

## What a child can do

| | Activity | What happens | Sarvam product |
|---|---|---|---|
| 🔤 | **Learn words** | 66 everyday words in 8 topics. See the picture, hear the word, say it back. | Bulbul · Saaras |
| 🏠 | **Taught in your home language** | Meanings, praise, Mitthu's questions and chat starters are in the language spoken at home. Menus and buttons stay in English. | — |
| ✍️ | **Read it in your own script** | How to say each word, in the letters the child reads at home: कुत्ता is குத்தா for a Tamil child. | — |
| 🔗 | **"You already know this!"** | A new word that sounds like the child's own, such as হাতি and हाथी, says so. Worked out by rule from the sounds, with no AI. | — |
| 🎤 | **Speak up** | Pick easy (words), medium (phrases) or hard (sentences), say it aloud and earn up to three stars for how close you were. Then hear yourself and Mitthu one after the other. | Saaras |
| 🎯 | **Listening quiz** | Hear a word and tap the right picture. | Bulbul |
| 📖 | **Story time** | A brand-new short story every time, read aloud with each word lit up as it is spoken. Then the child reads each line aloud for stars. | Sarvam-105B · Mayura · Bulbul · Saaras |
| 📷 | **Snap your textbook** | Photograph up to five school book pages, put them in order, read along with each, then practise their words. Also on the story screen. | Sarvam Vision · Sarvam-105B · Mayura · Bulbul · Saaras |
| 🦜 | **Chat with Mitthu** | A spoken conversation with a parrot who only answers in the new language. Reply in that language for a bonus star. | Saaras · Sarvam-105B · Mayura · Bulbul |
| 🙈 | **Mitthu forgot!** | Once a day Mitthu forgets five words the child has learnt, and the child teaches them back from memory. | Saaras · Bulbul |
| 💌 | **Send to family** | Turn a word the child can say into a picture card for WhatsApp. It is drawn on the device, and a grown-up chooses who gets it. | — |
| ⭐ | **Stars, streaks, badges** | Gentle rewards that bring a child back the next day. | — |

**11 languages, in any direction:** Hindi, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi,
Gujarati, Punjabi, Odia and English. A Tamil-speaking child can learn Hindi; a Hindi-speaking
child can learn Kannada. That is 110 language pairs from one small codebase, because every
lesson word is written once per language and any two languages can be paired.

## How Sarvam AI powers it

| Sarvam product | Model | Used for | Code |
|---|---|---|---|
| Speech to text | `saaras:v4` | Hearing the child, and detecting which language they spoke | [`src/lib/sarvam/client.ts`](src/lib/sarvam/client.ts) |
| Text to speech | `bulbul:v4-flash` | Mitthu's voice for every word, story line and reply | [`src/lib/sarvam/client.ts`](src/lib/sarvam/client.ts) |
| Translation | `mayura:v1` | Explaining stories, chats and book pages, and checking what the chat model wrote | [`src/lib/sarvam/client.ts`](src/lib/sarvam/client.ts) |
| Document reading | Sarvam Vision | Reading the text on a photographed book page | [`src/lib/sarvam/client.ts`](src/lib/sarvam/client.ts) |
| Chat completion | `sarvam-105b` | Writing stories and Mitthu's replies under child-safety rules | [`src/lib/sarvam/tutor.ts`](src/lib/sarvam/tutor.ts) |

All calls go through the official [`sarvamai`](https://www.npmjs.com/package/sarvamai) SDK.

## Architecture

The browser never talks to Sarvam. It calls five small API routes on the same Next.js app, and
those routes hold the API key and call Sarvam. There is no user database: a child's
progress, open activities and chats live in their own browser, through `lib/localStore.ts`.

```mermaid
flowchart LR
    subgraph Browser["🧒 Browser — React client components"]
        UI["Screens<br/>Learn · Speak · Story · Buddy"]
        Hooks["Hooks<br/>useSpeaker · useRecorder · useSayIt"]
        Store[("localStorage<br/>profile · progress · open activities")]
        UI --> Hooks
        UI <--> Store
    end

    subgraph Server["▲ Next.js server — route handlers"]
        Speak["GET /api/speak"]
        Listen["POST /api/listen"]
        Book["POST /api/book"]
        Story["POST /api/story"]
        Buddy["POST /api/buddy"]
        Lib["lib/sarvam<br/>speech · text · tutor"]
        Speak & Listen & Story & Buddy & Book --> Lib
    end

    subgraph Sarvam["🇮🇳 Sarvam AI"]
        Bulbul["Bulbul v4 Flash<br/>text to speech"]
        Saaras["Saaras v4<br/>speech to text"]
        Mayura["Mayura<br/>translate"]
        LLM["Sarvam-105B<br/>chat"]
        Vision["Sarvam Vision<br/>read a page"]
    end

    Hooks -- "fetch" --> Speak & Listen & Story & Buddy & Book
    Lib -- "sarvamai SDK<br/>(API key stays here)" --> Bulbul & Saaras & Mayura & LLM & Vision
```

### The "say it back" loop

This is the heart of the app: a child hears a word, says it, and gets stars.

```mermaid
sequenceDiagram
    actor Child
    participant App as Browser
    participant API as Shiksha API routes
    participant Sarvam as Sarvam AI

    Child->>App: taps 🔈 Listen
    App->>API: GET /api/speak?text=कुत्ता&language=hi-IN
    API->>Sarvam: Bulbul text-to-speech
    Sarvam-->>API: MP3 audio
    API-->>App: audio (cached for a year)
    App-->>Child: plays "कुत्ता"

    Child->>App: taps 🎤 and says the word
    App->>API: POST /api/listen (audio clip)
    API->>Sarvam: Saaras speech-to-text
    Sarvam-->>API: transcript
    API-->>App: { transcript }
    App->>App: compare with expected word → 0–3 stars
    App-->>Child: ⭐⭐⭐ "Perfect!"
```

### A conversation with Mitthu

```mermaid
sequenceDiagram
    actor Child
    participant App as Browser
    participant API as Shiksha API routes
    participant Sarvam as Sarvam AI

    Child->>App: speaks into the mic
    App->>API: POST /api/listen (no language given)
    API->>Sarvam: Saaras, auto-detect language
    Sarvam-->>App: transcript + detected language
    App->>API: POST /api/buddy (last 8 turns)
    API->>Sarvam: Sarvam-105B with child-safety rules
    Sarvam-->>API: reply in the new language
    API->>Sarvam: Mayura, translate reply to home language
    API-->>App: { reply, meaning }
    App->>API: GET /api/speak (reply)
    App-->>Child: Mitthu speaks, meaning shown below
```

## Project structure

Each folder has one job, and a file rarely needs to know about anything outside its own layer.

```
src/
├── app/                      One page file per screen: home, learn, speak, story, book, buddy, remember, family, me
│   ├── api/                  speak · listen · story · buddy · book
│   ├── fonts.ts              One typeface for all eleven languages
│   └── globals.css           Design tokens and animations
├── components/               Pieces that several screens share
│   ├── ui.tsx                Button, Card, Stars, tiles …
│   ├── motion.tsx            Mitthu, confetti, drifting letters
│   ├── WideLink · BookLink   Tiles as wide as the screen
│   ├── AppShell.tsx          Header, navigation, and onboarding for a new child
│   └── WordDeck · ReadAlong · Lesson · MicButton · Sound · Onboarding · LanguagePicker
├── hooks/                    useSpeaker · useRecorder · useStore (profile and progress)
├── lib/
│   ├── sarvam/client.ts      Every call to Sarvam (server-only)
│   ├── sarvam/tutor.ts       Prompts, safety rules, and checking what the models wrote
│   ├── server/               One error format, input checks, and limits on Sarvam calls
│   ├── api.ts                Browser helpers for calling our own routes
│   ├── checks.ts             Is this AI-written line right?
│   ├── scoring.ts            Pronunciation score, with sounds.ts and numbers.ts
│   ├── romanize.ts           Latin-letter readings
│   ├── homeScript.ts         How a word sounds, in the home language's letters
│   ├── cognates.ts           Does a new word sound like the child's own word for it?
│   └── languages · lessons · quiz · readAlong · streak · text · shrinkPhoto · bookPages · localStore
├── content/                  The curriculum as plain data: topics, speaking levels, their translations, story themes
└── types/                    Shapes shared by server and browser
```

## Design decisions

- **Lesson words are fixed, not generated.** `content/topics.ts` lists the English words with an
  emoji, and `content/lessonWords.ts` holds all ten translations. Live translation once taught
  "muskmelon" for watermelon and "fair-skinned" for white, so the list was chosen from two
  translators' answers and corrected by hand. Translated back into English, 634 of 640 match; the
  other six were checked by hand. No native speaker has reviewed the list yet.
  The medium and hard speaking phrases, in `content/speakingLevels.ts`, have had neither check.
  What Mitthu says while teaching, in `content/uiText.ts`, were only translated back by Mayura and compared.
- **Two models must agree.** For stories, chats and book pages, one Sarvam model says what a line
  means and another translates it separately. `lib/checks.ts`, plain rules with no AI, compares the
  two and also checks the script, length, repetition and unsuitable words. A story or chat line that
  fails is dropped or rewritten; a book line keeps its text, but Mitthu says he is not sure what it
  means. It cannot catch a mistake that both models make.
- **Readings by rule.** `lib/romanize.ts` spells out what is written, so a reading can never turn
  into something else, as the transliteration API's sometimes did.
- **Your own letters first.** Where the two scripts differ, `lib/homeScript.ts` writes the reading in the home
  script by rule. Scripts lack some of each other's sounds (Tamil writes "k" and "g" alike), so it is a guide to
  the sound, not a correct spelling. English homes, and Hindi with Marathi, see Latin letters.
- **One Sarvam boundary.** Everything under `lib/sarvam` is marked `server-only`, so the API
  key cannot be bundled into browser code by mistake. Model names live in one constant.
- **Pay for a word once.** `/api/speak` is a cacheable `GET`, so a CDN serves the same audio to
  every child after the first request. Lesson words need no translation call at all.
- **A bill that cannot run away.** Every route counts its Sarvam calls against a limit per visitor
  and a daily limit for the whole site, both set in `lib/server/usage.ts`.
- **Scoring by sound, not spelling.** Sarvam has no pronunciation-score API, so `scoring.ts`
  compares the transcript with the expected phrase itself. Every Indian script is folded onto one
  set of sounds, digits are read back as number words, and phrases are matched word by word. On
  two labelled sets of 330 answers it disagrees with the teacher label on under 3%, against 36%
  for plain edit distance. Those sets are written transcripts, not real recordings yet.
- **Safe for children by construction.** No accounts, no ads, no analytics, no user database. Voice
  clips are forwarded to Sarvam for transcription and never stored by Shiksha. Book photos are shrunk and stripped of hidden details such as location in the
  browser, then sent to Sarvam; Shiksha keeps no copy, but Sarvam may keep them for up to 45 days. Every prompt to
  the chat model carries the same child-safety rules, and Mitthu is told never to ask for
  personal details. The child's name stays on the device and is not sent to any API; it is on a family card, which leaves the device
  only if someone shares it.
  Rate limiting keeps only a hashed IP address, which expires within ten minutes.
- **The scripts are the artwork.** Each language brings its own colour and its own drifting letters,
  and one typeface family, Anek, is drawn for all ten Indian scripts and Latin. The child's voice
  draws the ring around the microphone.
- **Read-along for free.** Bulbul returns no word timings, so `readAlong.ts` works them out from the
  beats in each word. Against Saaras word timestamps on seven lines in six languages, every word
  lit up within a third of a second of being spoken.
- **Built for small hands.** Large tap targets, a five-item bottom bar, pictures instead of menus,
  visible focus rings, `lang` attributes for screen readers, and reduced-motion support.

## Run it locally

You need Node.js 26 and a Sarvam API key from the
[Sarvam dashboard](https://dashboard.sarvam.ai).

```bash
git clone https://github.com/abhay-codes07/shiksha.git
cd shiksha
npm install
cp .env.example .env.local     # then paste your key into .env.local
npm run dev                    # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm test` | Unit tests for scoring, quizzes, streaks, read-along and usage limits |
| `node scripts/live-check.ts <url>` | Try every language against the real Sarvam API |
| `npm run lint` | ESLint |

## Deploy

1. Import the repository in [Vercel](https://vercel.com/new). Leave the build settings as they are:
   [`vercel.json`](vercel.json) runs the API in Mumbai, close to Indian users, and stops a stuck
   request after two minutes. `package.json` picks the Node version.
2. Under **Environment Variables**, add `SARVAM_API_KEY`. It is the only one required, and it is
   read only on the server, so never give it a `NEXT_PUBLIC_` name.
3. Press **Deploy**. If you add or change a variable later, redeploy for it to take effect.
4. Open the site on a phone, allow the microphone, and try one word, one story and one book page.
   If it says "Shiksha is not set up yet", the key is missing from that deployment.

A deployed copy spends your Sarvam credits whenever anyone uses it. Before sharing a public link:

1. **Add Upstash Redis** from the Vercel Marketplace, connect it to the project and redeploy. It
   sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`, which Shiksha uses to share its limits across
   every server. Without Redis each server counts on its own, so the limits are only approximate.
2. **Check the limits** at the top of [`src/lib/server/usage.ts`](src/lib/server/usage.ts) against
   your Sarvam balance.
3. **Keep a small balance** on the Sarvam account behind the public key. That is the only hard cap.

## API reference

| Route | Input | Output |
|---|---|---|
| `GET /api/speak` | `?text=…&language=hi-IN` | `audio/mpeg` |
| `POST /api/listen` | multipart `audio`, optional `language` | `{ transcript, languageCode }` |
| `POST /api/book` | multipart `photo`, `language`, `homeLanguage` | `{ lines: [{ native, roman, meaning }], words: [{ native, roman, meaning }] }` |
| `POST /api/story` | `{ theme, language, homeLanguage }` | `{ title, lines: [{ native, roman, meaning }] }` |
| `POST /api/buddy` | `{ messages[], language, homeLanguage }` | `{ reply, meaning, written }` |

Errors always come back as `{ "error": "a short, friendly sentence" }`. A visitor or site over its
limit gets a `429` with a `Retry-After` header. A `meaning` is empty when it could not be checked.
`written` is Mitthu's reply with its English; send it back as his `content` in the next request's `messages`.

## What's next

See [`docs/PLAN.md`](docs/PLAN.md) for the build plan and [`docs/RESEARCH.md`](docs/RESEARCH.md)
for the research behind it. Next up: offline lesson packs.

---

Pictures: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT). Icons:
[Lucide](https://lucide.dev) (ISC). Type: [Anek](https://github.com/EkType/Anek) by Ek Type (OFL).
Code: [MIT](LICENSE).

<div align="center">
Built for the Sarvam AI Year-End Hackathon · Made with ❤️ for every child who thinks in more than one language.
</div>
