"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

export function SpotlightCard({
  href,
  external = false,
  className = "",
  children,
}: {
  href: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  function onMove(e: React.PointerEvent<HTMLAnchorElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  const cls = `spotlight lift glass group min-w-0 ${className}`;

  if (external) {
    return (
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onPointerMove={onMove}
        className={cls}
      >
        {children}
      </a>
    );
  }

  return (
    <Link ref={ref} href={href} onPointerMove={onMove} className={cls}>
      {children}
    </Link>
  );
}
