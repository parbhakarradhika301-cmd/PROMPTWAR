export const NARRATION = { rate: 0.96, pitch: 1, volume: 0.72 };

export function chooseVoice<T extends { name: string; lang: string; voiceURI: string }>(
  voices: T[],
  preferred = "",
): T | undefined {
  const chosen = voices.find((voice) => voice.voiceURI === preferred);
  if (chosen) return chosen;
  const english = voices.filter((voice) => /^en[-_]/i.test(voice.lang));
  const score = (voice: T) =>
    (/natural|enhanced|premium|neural/i.test(voice.name) ? 100 : 0) +
    (/samantha|jenny|aria|sara|google us english/i.test(voice.name) ? 20 : 0) +
    (/en-US/i.test(voice.lang) ? 5 : 0);
  return english.slice().sort((a, b) => score(b) - score(a))[0];
}

export function spokenText(text: string): string {
  return text
    .replace(/a\[mid\]|nums\[mid\]/g, "the middle value")
    .replace(/\bmid\b/g, "middle position")
    .replace(/≤/g, " less than or equal to ")
    .replace(/≥/g, " greater than or equal to ")
    .replace(/>/g, " greater than ")
    .replace(/</g, " less than ")
    .replace(/=/g, " equals ")
    .replace(/−/g, " minus ")
    .replace(/→/g, ", then ");
}

/** Called only from playback effects: no browser access during SSR. */
export function gentleSpeech(text: string): SpeechSynthesisUtterance {
  const speech = new SpeechSynthesisUtterance(spokenText(text));
  let preferred = "";
  try {
    preferred = localStorage.getItem("academy-voice") ?? "";
  } catch {
    /* Optional preference. */
  }
  const voice = chooseVoice(window.speechSynthesis.getVoices(), preferred);
  if (voice) {
    speech.voice = voice;
    speech.lang = voice.lang;
  } else speech.lang = "en-US";
  Object.assign(speech, NARRATION);
  return speech;
}
