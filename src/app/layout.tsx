import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Inter } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { InstallPrompt } from "@/components/InstallPrompt";
import { LocaleProvider } from "@/components/LocaleProvider";
import { TouchEffects } from "@/components/TouchEffects";
import { getLocale } from "@/lib/locale";
import "./globals.css";
import "./animations.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-texte", display: "swap" });
const serif = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-lecture", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Exercice de Prière",
  description: "Lire le Nouveau Testament en 45 jours, ensemble.",
  applicationName: "Exercice de Prière",
  appleWebApp: { capable: true, title: "Exercice Prière", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F3EC" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1C1A" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Exécuté avant le premier affichage : l'ouverture ne se montre qu'au lancement, pas à chaque page.
const EARLY_SCRIPT = "(function () {\n  try {\n    if (sessionStorage.getItem(\"ep-ouvert\")) document.documentElement.classList.add(\"sans-ouverture\");\n    sessionStorage.setItem(\"ep-ouvert\", \"1\");\n  } catch (e) {}\n  window.addEventListener(\"beforeinstallprompt\", function (event) {\n    event.preventDefault();\n    window.__epInstall = event;\n    window.dispatchEvent(new Event(\"ep-installation-possible\"));\n  });\n})();";

// Le thème choisi dans Réglages > Apparence est posé avant le premier affichage : aucun éclair blanc au démarrage.
// window.__epTheme(choix) sert aussi au réglage, pour changer de thème sans recharger.
const THEME_SCRIPT = `(function () {
  window.__epTheme = function (choix) {
    var html = document.documentElement;
    if (choix === "clair") html.setAttribute("data-theme", "light");
    else if (choix === "sombre") html.setAttribute("data-theme", "dark");
    else html.removeAttribute("data-theme");
    var sombre = choix === "sombre" || (choix !== "clair" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      var media = meta.getAttribute("media") || "";
      meta.setAttribute("content", choix === "clair" || choix === "sombre" ? (sombre ? "#0D1C1A" : "#F5F3EC") : media.indexOf("dark") >= 0 ? "#0D1C1A" : "#F5F3EC");
    });
  };
  var lire = function () { try { return localStorage.getItem("ep-theme"); } catch (e) { return null; } };
  window.__epTheme(lire());
  document.addEventListener("DOMContentLoaded", function () { window.__epTheme(lire()); });
})();`;

const SPARKS = [
  { x: "-7rem", delay: "0s" },
  { x: "-3.5rem", delay: "0.5s" },
  { x: "-1rem", delay: "0.2s" },
  { x: "2rem", delay: "0.7s" },
  { x: "4.5rem", delay: "0.35s" },
  { x: "7rem", delay: "0.85s" },
];

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${inter.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_SCRIPT }} />
      </head>
      <body>
        <div id="ouverture" aria-hidden="true">
          <span className="ouverture-halo" />
          <span className="ouverture-onde" />
          <span className="ouverture-onde" />
          <span className="ouverture-onde" />
          {SPARKS.map((spark) => (
            <span key={spark.x} className="ouverture-etincelle" style={{ "--x": spark.x, "--retard": spark.delay } as CSSProperties} />
          ))}
          <img src="/images/logo.webp" alt="" width={560} height={279} />
        </div>
        <LocaleProvider locale={locale}>
          {children}
          <ServiceWorkerRegister />
          <InstallPrompt />
          <TouchEffects />
        </LocaleProvider>
      </body>
    </html>
  );
}
