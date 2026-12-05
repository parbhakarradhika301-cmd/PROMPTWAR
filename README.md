# Binary Search Academy — Teach, Don't Tell

An AI learning companion for Binary Search. Learners **watch** binary search eliminate the wrong half step by step, **explain** it to a Socratic AI tutor that never hands over the answer, then **practise** adaptively with analytics that place them as Beginner, Intermediate or Pro.

## Flow
1. **Learn** (`/learn`) – four beginner chapters, including a six-step narrated elimination lesson. Pointers slide, the discarded half fades and is struck through, a decision panel lights up the branch taken. "Predict each comparison" mode pauses and lets the learner choose.
2. **AI Tutor** (`/tutor`) – the hackathon run on the Concept Card problem (`[3,8,12,17,23,31,38,42,56]`, target 31), which stays visible the whole time.
3. **Practice** (`/practice`) – 50 questions in 4 levels, with a timer, 2 hints each and a mentor chat. Wrong or unusually slow answers come back 4 questions later until they're beaten.
4. **Analytics** (`/analytics`) – questions done, wrong answers, repeats, average time, per-level accuracy, weak misconceptions, repeat-time improvement, and a Beginner / Intermediate / Pro level.
5. **Problems, Patterns, Visualizer** – 47 Easy/Medium/Hard interview problems with a 10-step lesson each, 14 patterns, and a visualizer for your own input.

## Tutor run rules (application-enforced)
`src/lib/tutor-flow.ts` holds a pure state machine. The AI only **classifies** the answer; the app decides what happens next.

| Rule | Where enforced |
|---|---|
| 3 learner turns, 2 progressive hints, 1 neutral clarification (turn 1 only; after it only Hint 1) | `decide()` |
| Correct → summary; Show Solution / plain request → solution and end; turn 3 not correct → solution | `decide()` |
| Labels: Demonstrated Understanding / Developing / Getting Started (clarification doesn't lower it) | `decide()` |
| Off-topic, empty, injection → redirect, uses a turn, never a hint | `decide()` + pre-screen |
| Start New Run resets turns, hints, clarification, conversation and assessment | `/tutor` |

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
1. Install dependencies with `bun install`.
2. Run the local app with `bun run dev`.
3. Run tests with `bunx vitest run --maxWorkers=2`.
4. The AI Gateway is configured by the hosting environment. Keep credentials server-side; never create a browser-visible key.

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

## Known limitations
- Progress is per browser and device.
- The optional code-execution extension isn't implemented; assessment uses written explanations only.
- The AI-generated tutor text can vary in wording. Limits and labels are deterministic.

- The hackathon requires the builder's own provider account/key on an eligible no-cost tier. This deployment uses Lovable AI Gateway; eligibility under that rule is not established and must be resolved before submission. No claim of complete submission compliance is made.
- Browser voices differ by operating system; natural voices are preferred when installed, but identical studio-quality audio cannot be guaranteed.
- A public GitHub repository and refreshed public deployment must be confirmed by the project owner before submitting. Saving code is not publishing the updated app.
