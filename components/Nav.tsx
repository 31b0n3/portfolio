"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/config";
import { ThemeToggle } from "@/components/ThemeToggle";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/security", label: "Security" },
  { href: "/channel", label: "Kênh học tập" },
];

export function Nav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function linkIsActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-nav backdrop-blur-md">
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
          <button
            type="button"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="press glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:text-fg sm:hidden"
          >
            {menuOpen ? (
              <X size={18} weight="bold" />
            ) : (
              <List size={18} weight="bold" />
            )}
          </button>
        </div>
      </nav>
      {menuOpen && (
        <div id="mobile-navigation" className="border-t border-line sm:hidden">
          <div className="mx-auto grid max-w-6xl gap-1 px-4 py-3">
            {LINKS.map((link) => {
              const active = linkIsActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-3 py-2.5 text-sm transition-colors ${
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
      )}
    </header>
  );
}
