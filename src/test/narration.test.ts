import { describe, expect, it } from "vitest";
import { chooseVoice, NARRATION, spokenText } from "@/lib/narration";

describe("calm narration", () => {
  const voices = [
    { name: "Basic", lang: "en-US", voiceURI: "basic" },
    { name: "Jenny Natural", lang: "en-US", voiceURI: "natural" },
    { name: "French", lang: "fr-FR", voiceURI: "french" },
  ];
  it("prefers a natural English voice over a basic voice", () => {
    expect(chooseVoice(voices)?.voiceURI).toBe("natural");
  });
  it("respects the learner's selected voice", () => {
    expect(chooseVoice(voices, "basic")?.voiceURI).toBe("basic");
  });
  it("uses a normal pitch and softened volume", () => {
    expect(NARRATION.pitch).toBe(1);
    expect(NARRATION.volume).toBe(0.72);
    expect(NARRATION.rate).toBe(0.96);
  });
  it("speaks comparisons as words", () => {
    expect(spokenText("nums[mid] < 31")).toBe("the middle value  less than  31");
  });
});
