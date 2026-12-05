import { z } from "zod";

/** Validated shape of a mentor chat request; caps lengths so oversized or malformed input never reaches the AI. */
export const MentorRequest = z.object({
  kind: z.enum(["problem", "practice", "general"]),
  id: z.string().max(100),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(40),
});
export type MentorRequest = z.infer<typeof MentorRequest>;
