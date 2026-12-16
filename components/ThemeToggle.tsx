import { Moon, Sun } from "@phosphor-icons/react/dist/ssr";

export function ThemeToggle() {
  return (
    <button
      type="button"
      data-theme-toggle
      suppressHydrationWarning
      aria-label="Đổi chế độ sáng tối"
      className="touch-target press glass relative z-10 flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted hover:text-fg"
    >
      <span className="theme-icon-dark inline-flex" aria-hidden>
        <Moon size={18} weight="duotone" />
      </span>
      <span className="theme-icon-light" aria-hidden>
        <Sun size={18} weight="duotone" />
      </span>
      <span className="sr-only">Đổi chế độ sáng tối</span>
    </button>
  );
}
