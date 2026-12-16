import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SkyBackground } from "@/components/SkyBackground";
import { DachshundEffects } from "@/components/DachshundEffects";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SITE } from "@/lib/config";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "vietnamese"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  weight: ["400", "500", "600"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.siteUrl),
  title: {
    default: `${SITE.displayName} — ${SITE.nickname}`,
    template: `%s — ${SITE.nickname}`,
  },
  description:
    "Portfolio của Duy Lâm (31b0n3) — sinh viên An toàn thông tin, luyện PWN và chủ kênh học tập Học căng chơi giỏi.",
  openGraph: {
    title: `${SITE.displayName} — ${SITE.nickname}`,
    description:
      "Sinh viên An toàn thông tin, luyện PWN và kể lại hành trình học trên kênh Học căng chơi giỏi.",
    url: "/",
    siteName: `${SITE.displayName} · ${SITE.nickname}`,
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.displayName} — ${SITE.nickname}`,
    description:
      "Sinh viên An toàn thông tin, luyện PWN và kể lại hành trình học trên kênh Học căng chơi giỏi.",
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f1" },
    { media: "(prefers-color-scheme: dark)", color: "#10151d" },
  ],
};

const themeInit = `(function(){function sync(d){var r=document.documentElement;if(d){r.classList.add("dark");}else{r.classList.remove("dark");}var c=document.querySelectorAll("[data-theme-toggle]");for(var i=0;i<c.length;i++){c[i].setAttribute("aria-label",d?"Chuyển sang chế độ sáng":"Chuyển sang chế độ tối");}}var d=false;try{var t=localStorage.getItem("theme");d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;}catch(e){}sync(d);document.addEventListener("DOMContentLoaded",function(){sync(document.documentElement.classList.contains("dark"));});document.addEventListener("click",function(e){var n=e.target;while(n&&n!==document&&!(n.hasAttribute&&n.hasAttribute("data-theme-toggle"))){n=n.parentNode;}if(!n||n===document){return;}var d=!document.documentElement.classList.contains("dark");sync(d);try{localStorage.setItem("theme",d?"dark":"light");}catch(e){}});})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${beVietnam.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <link rel="preload" href="/dachshund.svg" as="image" />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="flex min-h-dvh min-w-0 flex-col font-sans">
        <a
          href="#noi-dung"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-contrast"
        >
          Tới nội dung chính
        </a>
        <SkyBackground />
        <DachshundEffects />
        <Nav />
        <main id="noi-dung" className="min-w-0 flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
