"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/config";
import { ThemeToggle } from "@/components/ThemeToggle";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/security", label: "Security" },
  { href: "/blog", label: "Blog" },
  { href: "/channel", label: "Kênh học tập" },
];

export function Nav() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const close = () => { el.open = false; };
    const outside = (event: Event) => {
      if (el.open && event.target instanceof Node && !el.contains(event.target)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && el.open) {
        close();
        el.querySelector("summary")?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 40rem)");
    close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    wide.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      wide.removeEventListener("change", close);
    };
  }, [pathname]);

  function linkIsActive(href: string) {
    return href === "/" ? pathname === "/" : (pathname === href || pathname.startsWith(href + "/"));
  }

  return (
    <header className="isolate sticky top-0 z-40 border-b border-line bg-nav backdrop-blur-md">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-4 py-3 sm:h-16 sm:px-8 sm:py-0"
      >
        <Link
          href="/"
          className="shrink-0 font-mono text-sm font-semibold tracking-tight text-fg"
        >
          {SITE.nickname}
        </Link>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex sm:gap-2">
            {LINKS.map((link) => {
              const active = linkIsActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? "bg-accent-soft font-medium text-fg"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <ThemeToggle />
          <details ref={menu} className="mobile-menu relative shrink-0 sm:hidden">
            <summary
              aria-controls="mobile-navigation"
              className="touch-target press glass flex min-h-11 list-none items-center gap-2 rounded-full px-3.5 text-xs font-semibold text-muted hover:text-fg"
            >
              <span className="mobile-menu-closed inline-flex" aria-hidden>
                <List size={17} weight="bold" />
              </span>
              <span className="mobile-menu-open" aria-hidden>
                <X size={17} weight="bold" />
              </span>
              <span>Menu</span>
            </summary>
            <div
              id="mobile-navigation"
              className="absolute right-0 top-full z-50 mt-2 w-[min(280px,calc(100vw-2rem))] rounded-2xl border border-line bg-card-strong p-2 shadow-[0_18px_44px_var(--shadow-tint)] backdrop-blur-xl"
            >
              <div className="mx-auto grid max-w-6xl gap-1">
                {LINKS.map((link) => {
                  const active = linkIsActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => { if (menu.current) menu.current.open = false; }}
                      className={`touch-target rounded-xl px-3 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-accent-soft font-medium text-fg"
                          : "text-muted hover:bg-card hover:text-fg"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
