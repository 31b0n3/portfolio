import { GithubLogo, YoutubeLogo, TiktokLogo, FacebookLogo, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { SITE } from "@/lib/config";

const SOCIALS = [
  { href: SITE.github, label: "GitHub của mình", Icon: GithubLogo },
  { href: SITE.youtube.url, label: "Kênh YouTube", Icon: YoutubeLogo },
  { href: SITE.tiktok.url, label: "TikTok", Icon: TiktokLogo },
  { href: SITE.facebook.url, label: "Facebook", Icon: FacebookLogo },
  { href: `mailto:${SITE.email}`, label: "Email", Icon: EnvelopeSimple },
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {SITE.displayName} ·{" "}
          <span className="font-mono">{SITE.nickname}</span>
        </p>
        <ul className="flex items-center gap-1.5">
          {SOCIALS.map(({ href, label, Icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="press glass flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:text-accent"
              >
                <Icon size={18} weight="duotone" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
