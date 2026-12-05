import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { gatewayAi, runTurn } from "./tutor.server";

const Input = z.object({
  state: z.object({
    turn: z.number().int().min(0).max(3),
    hints: z.number().int().min(0).max(2),
    clarified: z.boolean(),
    done: z.boolean(),
    label: z.enum(["Demonstrated Understanding", "Developing", "Getting Started"]).nullable(),
    misconceptions: z.array(z.string().max(60)).max(5),
  }),
  history: z
    .array(z.object({ role: z.enum(["learner", "tutor"]), text: z.string().max(4000) }))
    .max(12),
  text: z.string().max(2000),
  solutionButton: z.boolean(),
});

export const tutorTurn = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    if (data.state.done) return { error: "This run is finished. Start a new run." } as const;
    const r = await runTurn(data.state, data.history, data.text, gatewayAi, data.solutionButton);
    return { result: r } as const;
  });
