# Haal-Chaal

**A daily voice check-in call for elderly parents who live alone, in their own language.**

Every evening Haal-Chaal calls the parent. A warm voice asks about their day, their medicines (by the names the family uses), food and sleep. It remembers yesterday ("you mentioned knee pain, how is it today?") and passes on a message from the family. The parent installs nothing, reads nothing and types nothing. They just answer and talk.

Their children, usually in another city, get a short daily summary, a 7-day health view, and alerts when something is wrong: a medicine missed two days running, a serious symptom, or no answer.

Built for **Build for Bharat · India Runs on Voice** (Scaler × Wispr Flow), Round 2. Theme: **Healthcare access**.

## Run it

Needs Docker (Docker Desktop, OrbStack or similar) and Chrome.

```bash
git clone https://github.com/Poochi2011/haal-chaal.git
cd haal-chaal
docker compose up --build
```

Run the last command inside the `haal-chaal` folder: Docker reads `docker-compose.yml` from there, so no file name is needed. The first build takes a few minutes. Then open **http://localhost:3000** in Chrome. Stop it with `Ctrl+C`, or `docker compose down`.

**No API key is needed.** A copy without its own key sends the AI requests to the hosted app (https://haal-chaal-alpha.vercel.app), which holds the key on its server, so the full AI conversation works in all 10 languages. If that can't be reached, the app falls back to **demo mode**: a scripted Hindi/English call and a rule-based summary.

Local dev without Docker: `npm install && npm run dev`.

## Try it in 2 minutes

1. Open the app → **Explore with a sample family**: two parents, Mummy-ji (Lucknow) and Papa (Kanpur), each with their own language, medicines and 6 days of calls.
2. The dashboard shows each parent's latest summary, medicines, mood, alerts and the week's trends. Switch parents with the pills at the top.
3. Tap **Call** → **Answer** and talk back out loud, as the parent would. Allow the microphone. You can also tap **Type** to type the answers.
4. After the call, the summary, any alerts and the 7-day view update straight away.
5. Try saying *"seene mein dard ho raha hai"* (chest pain) to see the emergency path.

## How it works

```
Browser (Chrome)
 ├─ /welcome   onboarding: parent, language (10 Indian languages), medicines
 ├─ /call      the parent's call: speech-to-text → AI turn → text-to-speech, live captions
 ├─ /          family dashboard: summary, checks, alerts, message for the next call
 ├─ /calls     history with transcripts
 └─ /health    7-day grid + slow-change trends
        │
        ▼
Next.js server
 ├─ POST /api/turn     next line of the conversation (Claude Haiku 5.5, forced JSON via tool)
 └─ POST /api/extract  call → medicines / food / sleep / mood / complaints / emergency
        ├─ no key here → same request to the hosted app, which holds the key (src/lib/liveProxy.ts)
        └─ AI unreachable or error → demo script + rule-based extraction (src/lib/demo.ts)
```

| Part | What we use | If it fails |
|---|---|---|
| Listening | Browser Web Speech API (hi-IN, ta-IN, bn-IN…) | Switches to typed answers |
| Conversation and summary | Claude Haiku 5.5 (`claude-haiku-5-5`) | Scripted call + rule-based summary |
| Speaking | Browser speech synthesis, Indian voices | Captions only, with a notice |
| Emergency detection | Rule-based patterns (`src/lib/safety.ts`) **and** the AI | The rules always run, even offline |
| Storage | Browser localStorage (prototype) | Not applicable |

### Safety rules
- It never guesses. A missing or unclear answer is stored as **unclear**.
- It never gives medical advice or changes doses.
- Chest pain, breathlessness, a fall or dizziness stops the routine, tells the parent their family is being informed, and raises a red alert. Rules can only *add* an emergency, never remove one.
- It asks again on low-confidence speech and gently re-asks after silence. Two silences end the call and alert the family.

## Code map
- `src/lib/speech.ts`: listening with pause tolerance for elderly speakers, voice selection
- `src/app/call/page.tsx`: the call loop
- `src/app/api/turn/route.ts`: conversation prompt, memory, language and script control
- `src/app/api/extract/route.ts`: structured extraction
- `src/lib/insights.ts`: alerts and trends
- `src/lib/demo.ts`: no-key demo mode

## Real phone calls (optional)

The call screen has an **In browser / Ring their phone** toggle. "Ring their phone" places a real call to the **parent's** number (from Family settings) through [Retell AI](https://retellai.com), which handles telephony, Indian-language speech recognition and a natural neural voice. Our server supplies the instructions, greeting and memory for each call, then reads the transcript back and builds the same summary.

```bash
# .env.local
RETELL_API_KEY=...
RETELL_FROM_NUMBER=+1...          # a number in your Retell account
node scripts/setup-retell.mjs     # prints RETELL_AGENTS=..., add it to .env.local
```

Without these, the toggle is disabled and everything else works as before.

**Call failsafes** (`scripts/retell-settings.mjs`, applied with `node --env-file=.env.local scripts/update-retell.mjs`): the agent has a hang-up tool and rules for using it (after the goodbye, when the parent is busy, when it can't be heard twice in a row, when about four exchanges get nowhere, on reaching an answering machine, and after an emergency message). It waits 0.8 s after pickup before speaking, checks in after 8 s of quiet, hangs up after 20 s of silence, stops ringing after 40 s, and no call can run past 6 minutes. Voicemail gets a short message, or the full alert on an emergency call. A call where the parent only said "hello?" or nothing clear counts as not answered, so the normal retry runs.

**Rate limits.** Real calls cost money and ring real people, so `src/lib/ratelimit.ts` caps them (browser calls are not limited): per visitor 6 calls in 10 minutes and 25 a day, per phone number 4 in 10 minutes and 15 a day, and for the whole app 40 an hour and 200 a day. The counts come from Retell's own call log, so they hold across serverless instances without a database, with an in-memory check in front for bursts. Visitors are counted by a salted hash, never the raw IP. The emergency alert line also caps every field it reads aloud.

## Emergency escalation
If a parent mentions chest pain, breathlessness, a fall or fainting (caught by both the AI and rule-based patterns in `src/lib/safety.ts`), Haal-Chaal immediately **rings the family member's own phone** with a short spoken alert (`/api/phone/alert`), at most once per parent every 10 minutes. The family member's number is set during onboarding or in Family settings.

## Missed calls
A missed call is retried every 10 minutes, up to 4 attempts in total. One missed call only shows a gentle note ("might just be busy"); if all 4 go unanswered, the dashboard shows a red alert and the family member gets an alert call. (In this prototype the retries run while the call screen is open; in the demo, "Skip the 10-minute wait" shows the whole flow.)

## Images
The parent portraits (`public/parent.jpg`, `public/father.jpg`) and the sunrise banner (`public/hero-*.webp`) were generated with ChatGPT image generation for this prototype. They are not real people.
