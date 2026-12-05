import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CodeTabs({ cpp, py }: { cpp: string; py: string }) {
  const [lang, setLang] = useState<"cpp" | "py">("cpp");
  const [copied, setCopied] = useState(false);
  const code = lang === "cpp" ? cpp : py;
  return (
    <div className="overflow-hidden rounded-xl border bg-code">
      <div className="flex items-center gap-1 border-b px-2 py-1.5">
        {(["cpp", "py"] as const).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            className={cn(
              "rounded-md px-3 py-1 text-xs font-medium",
              lang === l
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {l === "cpp" ? "C++" : "Python"}
          </button>
        ))}
        <button
          type="button"
          className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
          onClick={() => {
            void navigator.clipboard?.writeText(code).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        {code.split("\n").map((line, i) => {
          const ci = line.indexOf(lang === "cpp" ? "//" : "#");
          return (
            <div key={i} className="table-row">
              <span className="table-cell select-none pr-4 text-right text-muted-foreground/50">
                {i + 1}
              </span>
              <span className="table-cell whitespace-pre">
                {ci >= 0 ? (
                  <>
                    {line.slice(0, ci)}
                    <span className="text-ptr-low">{line.slice(ci)}</span>
                  </>
                ) : (
                  line
                )}
              </span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
