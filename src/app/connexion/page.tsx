import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { LoginForm } from "@/components/LoginForm";
import { Resources } from "@/components/Resources";
import { TOTAL_DAYS, dateOfDay, formatDayMonth } from "@/lib/program";
import { getLocale, getT } from "@/lib/locale";
import { getCurrentMember } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Connexion · Exercice de Prière", "Log in · Exercice de Prière") };
}

export default async function LoginPage() {
  if (await getCurrentMember()) redirect("/");
  const locale = await getLocale();
  const first = formatDayMonth(dateOfDay(1), locale);
  const last = formatDayMonth(dateOfDay(TOTAL_DAYS), locale);
  return (
    <main className="connexion">
      <img className="connexion-logo" src="/images/logo.webp" alt="Exercice de Prière" width={560} height={279} />
      <p className="connexion-accroche">
        {locale === "en" ? "The New Testament in 45 days, together." : "Le Nouveau Testament en 45 jours, ensemble."}
        <br />
        {locale === "en" ? `From ${first} to ${last} 2026.` : `Du ${first} au ${last} 2026.`}
      </p>
      <LanguageSwitch card={false} />
      <LoginForm supportUrl={process.env.SUPPORT_WHATSAPP_URL} />
      <Resources locale={locale} />
      <a className="lien-bouton" href="/installer">
        {locale === "en" ? "Install the app on my phone" : "Installer l'app sur mon téléphone"}
      </a>
    </main>
  );
}
