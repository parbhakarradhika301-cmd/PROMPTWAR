<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Tutor run limits (turns, hints, clarification, labels) live in `src/lib/tutor-flow.ts` `decide()`; the AI only classifies and phrases. Why: the hackathon requires application-enforced limits.
- The tutor's source of truth is `src/data/concept-card.ts`; never add other learning material to tutor prompts. Why: concept restriction rule.
- AI calls go through `@lovable.dev/ai-gateway` in `*.server.ts` only (`tutor.server.ts`, `mentor.server.ts`). Why: keep keys server-side.
- Any AI failure must fall back to the rule-based path and be labelled "Offline mode". Why: the hackathon requires a clearly labelled fallback.
- Question content lives in `src/data/` (problems split easy/medium/hard, practice bank JSON), separate from UI. Why: maintainable content.
- Animations derive from `src/lib/engine.ts` step generators so visuals and answers can't disagree; tests compare it with brute force.
- Practice scheduling lives in `src/lib/practice-engine.ts` (pure, tested): a wrong or slow answer is repeated after `REPEAT_GAP` questions.
- Learner progress is stored only in localStorage; no personal data. Why: the privacy rule, and no accounts are needed.

- Every answer review uses shared walkthrough frames: engine-generated frames for guided array/answer searches, authored traces or reasoning sequences for other questions. Why: avoid inventing a classic-search animation for a different algorithm.
- Narrated walkthrough playback stays browser-side and advances on speech completion, with readable steps when voice is unavailable. Why: keep narration aligned with the displayed decision.
- Main navigation presents four learner destinations; progress and specialist tools stay in a secondary menu. Why: keep the learning path easy to find on phones and desktops.
- Appearance uses global semantic CSS tokens and a saved browser preference applied after hydration. Why: keep all pages consistent without a server/browser rendering mismatch.
- Browser narration uses shared voice selection and speech settings, preferring natural English voices and preserving learner choice. Why: keep every lesson and review consistent and less robotic.
