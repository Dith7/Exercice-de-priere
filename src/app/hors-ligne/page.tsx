import type { Metadata } from "next";
import { getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Hors connexion · Exercice de Prière", "Offline · Exercice de Prière") };
}

// Page publique : le service worker la garde en cache dès l'installation.
export default async function OfflinePage() {
  const t = await getT();
  return (
    <main className="page page-simple">
      <h1 className="titre-page">{t("Pas de connexion", "No connection")}</h1>
      <p>
        {t(
          "Cette page n'a pas encore été enregistrée sur votre téléphone. Les pages déjà visitées restent consultables sans réseau.",
          "This page has not been saved on your phone yet. Pages you have already visited stay available without a network.",
        )}
      </p>
      <a className="bouton" href="/">
        {t("Réessayer", "Try again")}
      </a>
    </main>
  );
}
