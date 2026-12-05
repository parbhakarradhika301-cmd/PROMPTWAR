import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function VoiceChoice({ onChange }: { onChange: () => void }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selected, setSelected] = useState("auto");
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () =>
      setVoices(window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang)));
    load();
    try {
      setSelected(localStorage.getItem("academy-voice") || "auto");
    } catch {
      /* Optional preference. */
    }
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", load);
  }, []);
  return (
    <Select
      value={selected}
      onValueChange={(value) => {
        setSelected(value);
        try {
          localStorage.setItem("academy-voice", value === "auto" ? "" : value);
        } catch {
          /* Optional preference. */
        }
        onChange();
      }}
    >
      <SelectTrigger aria-label="Narration voice" className="w-48 max-w-full text-xs">
        <SelectValue placeholder="Narration voice" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="auto">Gentle voice · automatic</SelectItem>
        {voices.map((v) => (
          <SelectItem key={v.voiceURI} value={v.voiceURI}>
            {v.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
