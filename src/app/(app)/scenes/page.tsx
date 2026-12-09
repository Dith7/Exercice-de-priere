import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";
import { ScenesGrille } from "@/components/SceneCard";
import { translator } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/locale";
import { getProgramState } from "@/lib/program";
import { pastScenes } from "@/lib/scenes";
import { requireMember } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Vidéos · Exercice de Prière", "Videos · Exercice de Prière") };
}

/** Toutes les vidéos déjà parues, pour revoir une scène ou rattraper un jour. */
export default async function ScenesPage() {
  await requireMember();
  const locale = await getLocale();
  const t = translator(locale);
  const state = getProgramState();
  const scenes = pastScenes(state, locale);
  return (
    <main className="page">
      <div>
        <h1 className="titre-page">Parole en Scène</h1>
        <p className="discret">{t("Chaque jour, une scène de la lecture, jouée en quelques minutes.", "Each day, a scene from the reading, acted out in a few minutes.")}</p>
      </div>
      {scenes.length === 0 ? (
        <EmptyState
          title={t("Pas encore de vidéo", "No video yet")}
          text={t("Chaque jour, une scène de la lecture prend vie en vidéo. En attendant la première, lisez le passage du jour.", "Each day, a scene from the reading comes to life on video. Until the first one, read today's passage.")}
          action={{ label: t("Lire le passage du jour", "Read today's passage"), href: "/" }}
        />
      ) : (
        <ScenesGrille scenes={scenes} locale={locale} groupUrl={process.env.WHATSAPP_GROUP_URL} aujourdhui={state.phase === "active" ? state.day : null} />
      )}
    </main>
  );
}
