import type { Metadata } from "next";
import { ChangePinForm, LogoutButton } from "@/components/AccountForms";
import { BirthdayForm } from "@/components/BirthdayForm";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ThemeChoice } from "@/components/ThemeChoice";
import { ReminderToggle } from "@/components/ReminderToggle";
import { countSubscriptions } from "@/lib/data";
import { requireMember } from "@/lib/session";
import { translator } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Réglages · Exercice de Prière", "Settings · Exercice de Prière") };
}

export default async function SettingsPage() {
  const member = await requireMember();
  const devices = await countSubscriptions(member.id);
  const locale = await getLocale();
  const t = translator(locale);

  return (
    <main className="page">
      <h1 className="titre-page">{t("Réglages", "Settings")}</h1>
      <p className="discret">{t(`Connecté en tant que ${member.displayName}`, `Logged in as ${member.displayName}`)}</p>

      <LanguageSwitch />

      <ThemeChoice />

      <ReminderToggle publicKey={process.env.VAPID_PUBLIC_KEY ?? ""} />
      {devices > 0 && (
        <p className="discret">
          {t(`Rappels actifs sur ${devices} appareil${devices > 1 ? "s" : ""}.`, `Reminders on for ${devices} device${devices > 1 ? "s" : ""}.`)}
        </p>
      )}

      <BirthdayForm birthday={member.birthday} />

      <section className="carte pile">
        <h2 className="titre-section">{t("Installer l'app", "Install the app")}</h2>
        <p className="discret">{t("Ajoutez-la à l'écran d'accueil de votre téléphone pour l'ouvrir en un geste.", "Add it to your phone's home screen to open it in one tap.")}</p>
        <a className="bouton bouton-secondaire" href="/installer">
          {t("Voir comment faire", "See how")}
        </a>
      </section>

      <ChangePinForm />

      <LogoutButton />
    </main>
  );
}
