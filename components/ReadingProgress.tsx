"use client";

import { useEffect, useRef } from "react";

export function ReadingProgress({ target }: { target: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const article = document.getElementById(target);
    if (!article) return;
    let frame = 0;
    function update() {
      frame = 0;
      if (!article || !bar.current) return;
      const rect = article.getBoundingClientRect();
      const header = document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 64;
      const distance = rect.height - Math.max(0, innerHeight - header);
      const value = distance > 0 ? Math.min(1, Math.max(0, (header - rect.top) / distance)) : Number(rect.bottom <= innerHeight);
      bar.current.style.transform = "scaleX(" + value + ")";
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      if (bar.current) bar.current.style.transform = "scaleX(0)";
    };
  }, [target]);
  return <div ref={bar} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-accent" />;
}
