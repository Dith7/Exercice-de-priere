import type { Metadata } from "next";
import { DayRow } from "@/components/DayRow";
import { ScrollToToday } from "@/components/ScrollToToday";
import { getCheckedDays, getReadings } from "@/lib/data";
import { canCheckDay, formatDateShort, getProgramState, isSunday, lastDueDay } from "@/lib/program";
import { bookName, passageLabel, translator } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/locale";
import { requireMember } from "@/lib/session";
import { GROUPES_NT, abrege, ancreLivre, livreDuJour, livres, tableDesMatieres } from "@/lib/testament";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Calendrier · Exercice de Prière", "Calendar · Exercice de Prière") };
}

export default async function CalendarPage() {
  const member = await requireMember();
  const state = getProgramState();
  const [readings, checked] = await Promise.all([getReadings(), getCheckedDays(member.id)]);
  const lastDue = lastDueDay(state);
  const today = state.phase === "active" ? state.day : null;
  const locale = await getLocale();
  const t = translator(locale);

  const infos = livres(readings);
  const table = tableDesMatieres(readings);
  const section = (day: number) => ancreLivre(livreDuJour(readings[day - 1]));

  return (
    <main className="page">
      <div>
        <h1 className="titre-page">{t("Calendrier", "Calendar")}</h1>
        <p className="discret">{t("Le Nouveau Testament en 45 jours, livre par livre.", "The New Testament in 45 days, book by book.")}</p>
      </div>

      {/* Le sommaire : les 27 livres, chacun coloré selon ce qui en est lu */}
      <nav className="sommaire-nt" aria-label={t("Les livres du Nouveau Testament", "The books of the New Testament")}>
        {GROUPES_NT.map((groupe) => (
          <div key={groupe.id} className="sommaire-groupe">
            <span className="sommaire-groupe-nom">{locale === "en" ? groupe.en : groupe.fr}</span>
            <div className="sommaire-livres">
              {groupe.livres.map((book) => {
                const info = infos.get(book);
                const lus = info ? info.jours.filter((day) => checked.has(day)).length : 0;
                const etat = info && lus === info.jours.length ? "lu" : lus > 0 ? "en-cours" : "a-lire";
                const ici = today !== null && info?.jours.includes(today);
                return (
                  <a
                    key={book}
                    href={info ? `#${section(info.jours[0])}` : undefined}
                    className="sommaire-livre"
                    data-etat={etat}
                    data-ici={ici || undefined}
                    title={bookName(book, locale)}
                    aria-label={t(`${bookName(book, locale)}, ${etat === "lu" ? "lu" : etat === "en-cours" ? "en cours" : "à lire"}`, `${bookName(book, locale)}, ${etat === "lu" ? "read" : etat === "en-cours" ? "in progress" : "to read"}`)}
                  >
                    {abrege(book, locale)}
                  </a>
                );
              })}
            </div>
          </div>
        ))}
        <p className="sommaire-legende" aria-hidden="true">
          <span><i data-etat="lu" /> {t("lu", "read")}</span>
          <span><i data-etat="en-cours" /> {t("en cours", "in progress")}</span>
          <span><i data-ici="true" /> {t("aujourd'hui", "today")}</span>
        </p>
      </nav>

      <p className="legende">
        <i aria-hidden="true" />
        {t("Dimanche. Chaque jour se coche quand vous voulez, en retard comme en avance.", "Sunday. Tick any day whenever you like, late or ahead.")}
      </p>

      {table.map((groupe) => (
        <section key={groupe.id} className="groupe-nt" aria-label={locale === "en" ? groupe.en : groupe.fr}>
          <h2 className="groupe-nt-titre">{locale === "en" ? groupe.en : groupe.fr}</h2>
          {groupe.sections.map(({ book, jours }) => {
            const info = infos.get(book)!;
            const lus = jours.filter((reading) => checked.has(reading.day)).length;
            const premier = jours[0].day, dernier = jours[jours.length - 1].day;
            return (
              <section className="carte bloc" key={book} id={ancreLivre(book)} aria-label={bookName(book, locale)}>
                <div className="bloc-entete">
                  <h3 className="livre-titre">
                    {bookName(book, locale)}
                    <span>
                      {t(`${info.chapitres} chapitre${info.chapitres > 1 ? "s" : ""}`, `${info.chapitres} chapter${info.chapitres > 1 ? "s" : ""}`)}
                      {", "}
                      {premier === dernier ? t(`jour ${premier}`, `day ${premier}`) : t(`jours ${premier} à ${dernier}`, `days ${premier} to ${dernier}`)}
                    </span>
                  </h3>
                  <span className="bloc-compte" aria-label={t(`${lus} jours lus sur ${jours.length}`, `${lus} days read out of ${jours.length}`)}>
                    {lus}/{jours.length}
                  </span>
                </div>
                <ul className="jours">
                  {jours.map((reading) => (
                    <DayRow
                      key={reading.day}
                      day={reading.day}
                      passage={passageLabel(reading.passage, locale)}
                      dateLabel={formatDateShort(reading.date, locale)}
                      checked={checked.has(reading.day)}
                      locked={!canCheckDay(state, reading.day)}
                      future={reading.day > lastDue}
                      today={reading.day === today}
                      sunday={isSunday(reading.date)}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </section>
      ))}

      {process.env.CALENDAR_PDF_URL && (
        <a className="lien-bouton" href={process.env.CALENDAR_PDF_URL} download>
          {t("Télécharger le calendrier à imprimer", "Download the printable calendar (in French)")}
        </a>
      )}

      <blockquote className="verset">
        {t("« Ta parole est une lampe à mes pieds, et une lumière sur mon sentier. »", "“Your word is a lamp to my feet, and a light for my path.”")}
        <cite>{t("Psaume 119.105", "Psalm 119:105")}</cite>
      </blockquote>
      <ScrollToToday />
    </main>
  );
}
