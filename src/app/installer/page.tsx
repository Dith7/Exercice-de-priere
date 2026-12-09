import type { Metadata } from "next";
import { getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Installer l'app · Exercice de Prière", "Install the app · Exercice de Prière") };
}

// Page publique : on peut l'ouvrir avant de s'inscrire.
export default async function InstallPage() {
  const t = await getT();
  return (
    <main className="page page-simple">
      <h1 className="titre-page">{t("Installer l'app", "Install the app")}</h1>
      <p className="discret">
        {t(
          "L'app s'ajoute à l'écran d'accueil de votre téléphone, sans passer par un magasin d'applications.",
          "The app is added to your phone's home screen, without going through an app store.",
        )}
      </p>

      <section className="carte pile">
        <h2 className="titre-section">{t("Android, avec Chrome", "Android, with Chrome")}</h2>
        <ol className="etapes">
          <li>{t("Ouvrez ce site dans Chrome.", "Open this site in Chrome.")}</li>
          <li>{t("Touchez le menu ⋮ en haut à droite.", "Tap the ⋮ menu at the top right.")}</li>
          <li>{t("Choisissez « Installer l'application ».", "Choose “Install app”.")}</li>
        </ol>
      </section>

      <section className="carte pile">
        <h2 className="titre-section">{t("iPhone, avec Safari", "iPhone, with Safari")}</h2>
        <ol className="etapes">
          <li>{t("Ouvrez ce site dans Safari.", "Open this site in Safari.")}</li>
          <li>{t("Touchez le bouton Partager, en bas de l'écran.", "Tap the Share button at the bottom of the screen.")}</li>
          <li>{t("Choisissez « Sur l'écran d'accueil », puis « Ajouter ».", "Choose “Add to Home Screen”, then “Add”.")}</li>
        </ol>
        <div className="avis">
          <strong>{t("Important pour les rappels", "Important for reminders")}</strong>
          <span>
            {t(
              "Sur iPhone, ils fonctionnent seulement si l'app est installée sur l'écran d'accueil, avec iOS 16.4 ou plus récent. Activez-les ensuite depuis l'app installée.",
              "On iPhone, they only work if the app is installed on the home screen, with iOS 16.4 or later. Then turn them on from the installed app.",
            )}
          </span>
        </div>
      </section>

      <a className="bouton" href="/">
        {t("Retour à l'app", "Back to the app")}
      </a>
    </main>
  );
}
