import type { ReactNode } from "react";
import { type Locale, translator } from "@/lib/i18n";
import { BookIcon, ChatIcon, ChevronIcon, FlameIcon, PrinterIcon, StarIcon } from "./icons";

function Row(props: { href: string; icon: ReactNode; title: string; hint: string; download?: boolean; internal?: boolean }) {
  return (
    <li>
      <a
        className="ressource"
        href={props.href}
        {...(props.internal ? {} : props.download ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}
      >
        <span className="pastille-icone">{props.icon}</span>
        <span className="ressource-texte">
          <strong>{props.title}</strong>
          <span>{props.hint}</span>
        </span>
        <ChevronIcon />
      </a>
    </li>
  );
}

/**
 * Le lien du groupe WhatsApp n'est montré qu'aux membres connectés (`whatsapp`) :
 * sur la page de connexion publique, n'importe qui pourrait rejoindre le groupe.
 */
export function Resources({
  whatsapp = false,
  formations = false,
  versets = false,
  locale = "fr",
}: {
  whatsapp?: boolean;
  formations?: boolean;
  versets?: boolean;
  locale?: Locale;
}) {
  const t = translator(locale);
  const bibleUrl = process.env.BIBLE_APP_URL;
  const groupUrl = process.env.WHATSAPP_GROUP_URL;
  const calendarUrl = process.env.CALENDAR_PDF_URL;
  const supportUrl = process.env.SUPPORT_WHATSAPP_URL;
  if (!versets && !formations && !calendarUrl && !bibleUrl && !(whatsapp && (groupUrl || supportUrl))) return null;
  return (
    <section className="carte bloc" aria-label={t("Pour vous accompagner", "To help you along")}>
      <ul className="ressources">
        {versets && <Row href="/versets" internal icon={<StarIcon />} title={t("Mes versets", "My verses")} hint={t("Vos favoris, surlignages et notes", "Your favourites, highlights and notes")} />}
        {formations && (
          <Row
            href="/formations"
            internal
            icon={<FlameIcon size={22} />}
            title={t("Formations de préparation", "Preparation trainings")}
            hint={t("Trois formations pour tenir les 45 jours", "Three trainings to keep going for 45 days")}
          />
        )}
        {calendarUrl && (
          <Row href={calendarUrl} download icon={<PrinterIcon />} title={t("Calendrier à imprimer", "Printable calendar")} hint={t("PDF à suivre sur papier, chez vous", "PDF to follow on paper, at home (in French)")} />
        )}
        {bibleUrl && <Row href={bibleUrl} icon={<BookIcon />} title={t("Bible électronique Bethel", "Bethel Bible app")} hint={t("À télécharger sur le Play Store", "Download from the Play Store")} />}
        {whatsapp && groupUrl && <Row href={groupUrl} icon={<ChatIcon />} title={t("Groupe WhatsApp", "WhatsApp group")} hint={t("Facultatif : rejoignez les autres lecteurs", "Optional: join the other readers")} />}
        {whatsapp && supportUrl && (
          <Row href={supportUrl} icon={<ChatIcon />} title={t("Support Exercice de Prière", "Exercice de Prière support")} hint={t("Un problème technique ? Écrivez sur WhatsApp", "A technical problem? Message us on WhatsApp")} />
        )}
      </ul>
    </section>
  );
}
