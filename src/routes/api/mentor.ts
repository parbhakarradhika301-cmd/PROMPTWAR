import { createFileRoute } from "@tanstack/react-router";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { MentorRequest } from "@/lib/mentor-schema";
import { AI_MODEL } from "@/lib/ai-config.server";
import { MENTOR_RULES, mentorContext } from "@/lib/mentor.server";

export const Route = createFileRoute("/api/mentor")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = MentorRequest.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid request", { status: 400 });
        const { kind, id, messages } = parsed.data;
        const ctx = mentorContext(kind, id);
        if (!ctx) return new Response("Unknown question", { status: 404 });
        try {
          const stream = await streamResponse({
            model: AI_MODEL,
            instructions: `${MENTOR_RULES}\n\n${ctx}`,
            input: messages.map((m) => ({ role: m.role, content: m.content })),
          });
          const enc = new TextEncoder();
          const body = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                for await (const ev of stream) {
                  if (ev.type === "response.output_text.delta")
                    controller.enqueue(enc.encode(ev.delta));
                }
              } catch (e) {
                console.error("mentor stream error", e);
                controller.enqueue(
                  enc.encode("\n\n_The mentor lost connection. Please try again._"),
                );
              }
              controller.close();
            },
          });
          return new Response(body, {
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "no-store",
              "x-content-type-options": "nosniff",
            },
          });
        } catch (e) {
          console.error("mentor error", e);
          const status =
            typeof e === "object" && e && "status" in e && typeof e.status === "number"
              ? e.status
              : 500;
          const msg =
            status === 429
              ? "The mentor is busy right now. Please wait a moment and try again."
              : status === 402
                ? "The AI mentor has run out of credits for this workspace."
                : "The mentor couldn't respond. Please try again.";
          return new Response(msg, { status: status === 429 || status === 402 ? status : 500 });
        }
      },
    },
  },
});
