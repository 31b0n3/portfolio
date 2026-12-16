"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "@phosphor-icons/react/dist/ssr";

export function CopyButton({ value }: { value: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    let result: "copied" | "failed";
    try {
      await navigator.clipboard.writeText(value);
      result = "copied";
    } catch {
      result = "failed";
    }
    if (timer.current) clearTimeout(timer.current);
    setStatus(result);
    timer.current = setTimeout(() => setStatus("idle"), result === "copied" ? 2000 : 5000);
  }

  return (
    <span className="relative inline-flex shrink-0">
      <button type="button" onClick={copy} aria-label="Sao chép số tài khoản" className="press touch-target flex size-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-accent">
        {status === "copied" ? <Check size={17} weight="bold" className="text-accent" aria-hidden /> : <Copy size={17} weight="bold" aria-hidden />}
      </button>
      <span role="status" aria-atomic="true" className={status === "idle" ? "sr-only" : "pointer-events-none absolute right-0 bottom-full z-10 mb-1 w-max max-w-[min(12rem,calc(100vw-8rem))] rounded-xl bg-fg px-3 py-2 font-sans text-xs font-medium text-bg shadow-sm"}>
        {status === "copied" ? "Đã sao chép" : status === "failed" ? "Hãy chọn số và sao chép thủ công." : ""}
      </span>
    </span>
  );
}
