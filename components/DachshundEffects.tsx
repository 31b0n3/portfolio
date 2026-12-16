"use client";

import { useEffect, useRef } from "react";

export function DachshundEffects() {
  const layer = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = layer.current;
    const cursor = ring.current;
    if (!container || !cursor) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bursts = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    let frame = 0;
    let visible = false;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let lastBurst = -Infinity;

    function draw() {
      frame = 0;
      const dx = targetX - x, dy = targetY - y;
      const settled = Math.abs(dx) + Math.abs(dy) < 0.45;
      x = settled ? targetX : x + dx * 0.26;
      y = settled ? targetY : y + dy * 0.26;
      cursor!.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%)";
      if (!settled) frame = requestAnimationFrame(draw);
    }

    function hide() {
      visible = false;
      cursor!.removeAttribute("data-visible");
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function move(event: PointerEvent) {
      if (reduced.matches || event.pointerType !== "mouse") { hide(); return; }
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        x = targetX;
        y = targetY;
        draw();
        cursor!.setAttribute("data-visible", "");
      }
      const interactive = event.target instanceof Element && event.target.closest(
        'a, button, summary, input, select, textarea, label, [role="button"]'
      );
      cursor!.toggleAttribute("data-hover", !!interactive);
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function remove(burst: HTMLElement) {
      clearTimeout(bursts.get(burst));
      bursts.delete(burst);
      burst.remove();
    }

    function click(event: MouseEvent) {
      const trigger = event.target instanceof Element && event.target.closest("[data-dog-trigger]");
      if (event.button !== 0 || (event.detail === 0 && !trigger)) return;
      if (reduced.matches && !trigger) return;
      if (performance.now() - lastBurst < 95) return;
      lastBurst = performance.now();

      const rect = event.detail === 0 && trigger ? trigger.getBoundingClientRect() : null;
      const px = rect ? rect.left + rect.width / 2 : event.clientX;
      const py = rect ? rect.top + rect.height / 2 : event.clientY;
      const burst = document.createElement("span");
      burst.className = reduced.matches ? "dog-burst dog-still" : "dog-burst";
      burst.style.left = px + "px";
      burst.style.top = py + "px";
      const dogX = Math.min(innerWidth - 34, Math.max(34, px));
      const dogY = Math.min(innerHeight - 25, Math.max(65, py));
      burst.style.setProperty("--dog-x", dogX - px + "px");
      burst.style.setProperty("--dog-y", dogY - py + "px");
      burst.style.setProperty("--dog-drift", (dogX > innerWidth / 2 ? -1 : 1) * (innerWidth < 500 ? 21 : 31) + "px");

      const splash = document.createElement("span");
      splash.className = "dog-splash";
      const art = document.createElement("span");
      art.className = "dog-sprite";
      const pic = document.createElement("img");
      pic.src = "/dachshund.svg";
      pic.alt = "";
      pic.draggable = false;
      art.append(pic);
      const sparkle = document.createElement("span");
      sparkle.className = "dog-stars";
      sparkle.textContent = "✦";
      burst.append(splash, art, sparkle);

      const first = bursts.keys().next().value;
      if (bursts.size >= 6 && first) remove(first);
      container!.append(burst);
      bursts.set(burst, setTimeout(() => remove(burst), reduced.matches ? 850 : 1250));
    }

    function preferenceChanged() {
      hide();
      for (const burst of bursts.keys()) remove(burst);
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("click", click, { capture: true, passive: true });
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    reduced.addEventListener("change", preferenceChanged);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("click", click, true);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      reduced.removeEventListener("change", preferenceChanged);
      preferenceChanged();
    };
  }, []);

  return <div ref={layer} className="dog-effects" aria-hidden="true"><div ref={ring} className="dog-cursor" /></div>;
}
