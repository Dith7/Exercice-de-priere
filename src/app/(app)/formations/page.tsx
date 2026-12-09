import type { Metadata } from "next";
import { CheckIcon, ChevronIcon, LockIcon } from "@/components/icons";
import { getFormationsDone } from "@/lib/data";
import { FORMATIONS, formationShortTitle, isFormationOpen } from "@/lib/formations";
import { formatDateLong, programToday } from "@/lib/program";
import { requireMember } from "@/lib/session";
import { getLocale, getT } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Formations · Exercice de Prière", "Trainings · Exercice de Prière") };
}

export default async function FormationsPage() {
  const member = await requireMember();
  const done = await getFormationsDone(member.id);
  const today = programToday();
  const locale = await getLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  return (
    <main className="page">
      <h1 className="titre-page">{t("Se préparer au voyage", "Prepare for the journey")}</h1>
      <p>
        {t(
          "Trois formations, qui s'ouvrent une par une, pour commencer avec les bonnes raisons et tenir jusqu'au bout.",
          "Three trainings, opening one by one, to start for the right reasons and keep going to the end.",
        )}
      </p>
      <ul className="formations-liste">
        {FORMATIONS.map((formation) => {
          const open = isFormationOpen(formation, today);
          const finished = done.has(formation.n);
          const content = (
            <>
              <span className="formations-pastille" data-fait={finished}>
                {finished ? <CheckIcon size={20} /> : open ? formation.n : <LockIcon size={18} />}
              </span>
              <span className="ressource-texte">
                <strong>{formationShortTitle(formation, locale)}</strong>
                <span>
                  {finished
                    ? t(`Formation ${formation.n} terminée`, `Training ${formation.n} done`)
                    : open
                      ? t(`Formation ${formation.n} · environ ${formation.minutes} minutes`, `Training ${formation.n} · about ${formation.minutes} minutes`)
                      : t(`S'ouvre le ${formatDateLong(formation.ouverture)}`, `Opens on ${formatDateLong(formation.ouverture, locale)}`)}
                </span>
              </span>
            </>
          );
          return (
            <li key={formation.n}>
              {open ? (
                <a className="carte formations-ligne" href={`/formations/${formation.n}`}>
                  {content}
                  <ChevronIcon />
                </a>
              ) : (
                <div className="carte formations-ligne" data-ferme="true">
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
