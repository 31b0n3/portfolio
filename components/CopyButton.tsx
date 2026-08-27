"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "@phosphor-icons/react/dist/ssr";

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copy số tài khoản"
      className="press flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-accent"
    >
      {copied ? (
        <Check size={13} weight="bold" className="text-accent" />
      ) : (
        <Copy size={13} weight="bold" />
      )}
    </button>
  );
}
