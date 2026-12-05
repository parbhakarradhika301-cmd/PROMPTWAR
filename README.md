# Binary Search Academy — Teach, Don't Tell

An AI learning companion for Binary Search. Learners **watch** binary search eliminate the wrong half step by step, **explain** it to a Socratic AI tutor that never hands over the answer, then **practise** adaptively with analytics that place them as Beginner, Intermediate or Pro.

## Chosen vertical

Education — a beginner-focused AI learning companion for computer-science reasoning. The submission's assessed concept is Binary Search, using only the supplied Concept Card in `/tutor`. Guided problems and adaptive practice are supplementary learning experiences, separate from the judged run.

## Approach and logic

Teach, don't tell: invite a written attempt, evaluate it against the Concept Card, identify misconceptions, then give progressively useful hints rather than the answer. A pure application state machine—not the model—enforces turns, hint limits, clarification eligibility, final labels and solution requests. A correct first answer goes directly to a summary; otherwise the prescribed turn-by-turn flow applies.

## How the solution works

1. Open `/tutor`: the sorted array, target and required answer details remain visible.
2. Submit an explanation. The AI returns a structured assessment, not an unrestricted chatbot answer.
3. The application decides whether to clarify, hint, redirect, summarise or reveal the worked solution. A second AI call phrases only that permitted action.
4. Unsafe or malformed AI output triggers a clearly labelled rule-based fallback. Completed runs show the understanding label, its reason and one next-step recommendation.
5. Start New Run clears the conversation, counters and assessment. Narrated walkthroughs and practice help learners revisit their reasoning.

## Assumptions

- Learners use zero-based indexes and the sorted Concept Card array; all five required trace elements must be correct. Partial answers are not graded as correct.
- Judges use the [public hosted demo](https://midpoint-mentor-lab.lovable.app/tutor) with an internet connection. Visitors do not need a Lovable account or their own AI key.
- Hosted AI requests use the owner's Lovable workspace configuration and available AI credits. The repository intentionally contains no private credentials; an independent local run needs server-side AI configuration for live responses.
- Practice level labels are learning indicators, not a guarantee of mastery. Progress stays on the current browser/device; there are no student accounts or personal profiles.
- Voice narration depends on installed browser voices; readable steps remain available without speech support.

## Flow

1. **Learn** (`/learn`) – four beginner chapters, including a six-step narrated elimination lesson. Pointers slide, the discarded half fades and is struck through, a decision panel lights up the branch taken. "Predict each comparison" mode pauses and lets the learner choose.
2. **AI Tutor** (`/tutor`) – the hackathon run on the Concept Card problem (`[3,8,12,17,23,31,38,42,56]`, target 31), which stays visible the whole time.
3. **Practice** (`/practice`) – 50 questions in 4 levels, with a timer, 2 hints each and a mentor chat. Wrong or unusually slow answers come back 4 questions later until they're beaten.
4. **Analytics** (`/analytics`) – questions done, wrong answers, repeats, average time, per-level accuracy, weak misconceptions, repeat-time improvement, and a Beginner / Intermediate / Pro level.
5. **Problems, Patterns, Visualizer** – 47 Easy/Medium/Hard interview problems with a 10-step lesson each, 14 patterns, and a visualizer for your own input.

## Tutor run rules (application-enforced)

`src/lib/tutor-flow.ts` holds a pure state machine. The AI only **classifies** the answer; the app decides what happens next.

| Rule                                                                                               | Where enforced          |
| -------------------------------------------------------------------------------------------------- | ----------------------- |
| 3 learner turns, 2 progressive hints, 1 neutral clarification (turn 1 only; after it only Hint 1)  | `decide()`              |
| Correct → summary; Show Solution / plain request → solution and end; turn 3 not correct → solution | `decide()`              |
| Labels: Demonstrated Understanding / Developing / Getting Started (clarification doesn't lower it) | `decide()`              |
| Off-topic, empty, injection → redirect, uses a turn, never a hint                                  | `decide()` + pre-screen |
| Start New Run resets turns, hints, clarification, conversation and assessment                      | `/tutor`                |

## AI architecture

- Server function `tutorTurn` (`src/lib/tutor.functions.ts`) → `runTurn` (`src/lib/tutor.server.ts`).
- **Call 1, evaluate:** strict JSON schema `{category, misconception, missing}` from the Concept Card and reference answer. Learner text is wrapped in `<learner>` tags and treated as data.
- **App decision:** `decide(state, category)`.
- **Call 2, compose:** strict JSON `{message, next_step}` for the decided action (hint1 / hint2 / clarify / redirect / summary / solution) and the learner's misconception, with earlier messages included so hints aren't repeated.
- **Leak guard:** a hint, clarification or redirect that states the final index or count is thrown away and replaced.
- **Injection:** detected before the AI, and the raw text is never sent to the compose step.
- **Fallback:** if the provider fails, a rule-based classifier and fixed texts run instead, and every such reply is labelled **"Offline mode (rule-based fallback)"**.
- The model runs through the Lovable AI Gateway on the server. No key reaches the browser.

## Tests

`bunx vitest run` runs the automated test suite:

- the six judged scenarios (correct first try, wrong then right, wrong through turn 3, Show Solution, off-topic, injection)
- clarification limits, hint caps, the three sample answers, provider failure, and leak blocking
- the dry-run engine against brute force, the adaptive repeat scheduler, grading of all 50 bank answers, streaks and learner levels

## Stack

TanStack Start (React 19, Vite, file routes), Tailwind v4, shadcn/ui, Lovable AI Gateway (`@lovable.dev/ai-gateway`), Vitest.

## Privacy

No accounts and no personal data. Progress and analytics stay in the browser's localStorage.

## Setup

### Judge demo (recommended)

- **Website:** https://midpoint-mentor-lab.lovable.app
- **Judged tutor:** https://midpoint-mentor-lab.lovable.app/tutor
- **Public source:** https://github.com/parbhakarradhika301-cmd/PROMPTWAR (branch `main`)

Open the tutor link, submit a written trace or ask for help, and observe the turn/hint counters and final label. Click **Start new run** to test another scenario. The public deployment runs the AI on the owner's server configuration; judges do not enter a key.

### Local source inspection and tests

1. Install [Bun](https://bun.sh), download or clone this repository, and open a terminal in the project directory.
2. Install dependencies with `bun install --frozen-lockfile`.
3. Run the local app with `bun run dev` and open the address printed in the terminal.
4. Run tests with `bunx vitest run --maxWorkers=2`.

The hosted environment supplies `LOVABLE_API_KEY` privately. An independent checkout without a configured server-side key still opens lessons/practice and runs tests, but tutor calls use **Offline mode (rule-based fallback)**. Use the public deployment above to judge live AI. Never commit a private key or expose it with a `VITE_` variable. Updating GitHub source is separate from publishing app changes.

## Animated reviews and accessibility

- All 47 guided problems have an animated, narrated dry run and a review after the understanding check.
- All 50 practice questions have an animated review after submission, with mistake feedback and an invitation to describe the learner's approach.
- Array and answer-space animations use the tested engine; other problems use their authored decision sequences. These are interactive walkthroughs, not rendered video files.
- Playback advances after each spoken explanation. Learners can pause, step, restart, mute, or choose an available English browser voice.
- Light appearance is the default; the header toggle saves the light/dark preference locally.
- Main navigation: Learn & animations, Ask the tutor, Question bank, Practice. Progress, custom animations and patterns are in the secondary tools menu.

## Judge verification

The six scripted scenarios were exercised through `/tutor` using the live AI, not mocked replies: correct first attempt, wrong then correct, three wrong attempts, Show Solution, off-topic input and injection. All had the expected labels/counters, and Start New Run cleared context and assessment. Additional automated checks cover neutral clarification, final-turn redirects, malformed AI output, provider failure and leakage. A correct first answer goes directly to summary; it does not require an extra approach turn.

## Submission description (under 150 words)

Binary Search Academy teaches learners to reason about binary search rather than copy an answer. Its hackathon tutor uses the supplied Concept Card and visible target-31 exercise. Generative AI evaluates each written attempt, identifies missing steps and misconceptions, and phrases progressive Socratic hints. Application logic enforces three learner turns, at most two hints and one neutral clarification, immediate solution requests, evidence-based understanding labels and a single next-step recommendation. A fresh run clears the conversation and assessment. Injection-style messages cannot change the teaching rules; provider failures have a clearly labelled offline fallback. Narrated visual walkthroughs show comparisons and discarded ranges after assessment. The wider academy includes 47 guided problems, 50 adaptive practice questions and browser-local progress without student accounts.

## Evaluation criteria summary

- **Code quality:** pure, typed modules (`tutor-flow.ts`, `engine.ts`, `practice-engine.ts`) hold all rules; AI calls live only in `*.server.ts`; unused UI code removed.
- **Security:** no secrets in the client or repo; zod validation and length caps on every AI input; prompt-injection pre-screen, learner text wrapped as data, leak guard on hints; `no-store`/`nosniff` on AI responses.
- **Efficiency:** route-level code splitting, two small strict-JSON AI calls per turn with low reasoning effort, deterministic decisions without AI, no database round-trips.
- **Testing:** 103 Vitest tests covering the six judged scenarios, mentor input validation, limits, fallbacks, engine correctness and grading; scheduling regression checks compare 648 queue combinations against the previous implementation.
- **Accessibility:** skip-to-content link, semantic landmarks, labelled controls, `aria-pressed` toggles, keyboard-operable players, readable text alongside every narration, light/dark themes.
- **Problem statement alignment:** exact Concept Card, 3 turns / 2 hints / 1 clarification, three labels, one next step, Show Solution and Start New Run.

## Known limitations

- Progress is per browser and device.
- The optional code-execution extension isn't implemented; assessment uses written explanations only.
- The AI-generated tutor text can vary in wording. Limits and labels are deterministic.

- Browser voices differ by operating system; natural voices are preferred when installed, but identical studio-quality audio cannot be guaranteed.
- Hosted AI availability depends on the owner's workspace credits and provider availability; failures are clearly labelled, not presented as live AI.
