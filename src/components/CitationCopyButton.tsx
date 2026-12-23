"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CitationCopyButton({ citation }: { citation: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in non-HTTPS environments
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 border border-rule bg-paper px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-accent" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>Copy citation</span>
        </>
      )}
    </button>
  );
}
