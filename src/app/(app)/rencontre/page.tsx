import type { Metadata } from "next";
import { MeetingFlyer } from "@/components/MeetingFlyer";
import { MeetingForm, MeetingRegistered } from "@/components/MeetingForm";
import { getLocale, getT } from "@/lib/locale";
import { meetingWhen } from "@/lib/rencontre";
import { getMeetingSettings, getRegistration } from "@/lib/rencontreData";
import { requireMember } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rencontre « Viens ! » · Exercice de Prière", "“Viens !” gathering · Exercice de Prière") };
}

export default async function MeetingPage() {
  const member = await requireMember();
  const locale = await getLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const [meeting, registration] = await Promise.all([getMeetingSettings(), getRegistration(member.id)]);
  const when = meetingWhen(meeting, locale);
  // Le flyer n'apparaît que si l'organisateur l'a permis depuis son interface.
  const flyer = meeting.flyerShared ? (
    <MeetingFlyer
      shareText={t(
        `Rencontre de clôture « Viens ! » : ${when}, ${meeting.place}. Inscrivez-vous dans l'appli : https://exercice-de-priere.online/rencontre`,
        `“Viens !” closing gathering: ${when}, ${meeting.place}. Register in the app: https://exercice-de-priere.online/rencontre`,
      )}
    />
  ) : null;

  if (registration?.status === "inscrit" && meeting.status !== "attente") {
    return (
      <main className="page">
        <MeetingRegistered
          answers={{
            fullName: registration.fullName ?? member.displayName,
            phone: registration.phone ?? "",
            team: registration.team ?? "",
            highlight: registration.highlight ?? "",
            testimony: registration.testimony,
            testimonyText: registration.testimonyText ?? "",
            prayer: registration.prayer ?? "",
            help: registration.help,
          }}
          when={when}
          place={meeting.place}
          placeDetails={meeting.placeDetails}
          open={meeting.status === "ouvert"}
        />
        {flyer}
      </main>
    );
  }

  if (meeting.status !== "ouvert") {
    return (
      <main className="page">
        <section className="carte pile">
          <h1 className="titre-section">
            {meeting.status === "ferme" ? t("Les inscriptions sont closes", "Registration is closed") : t("Les inscriptions ne sont pas encore ouvertes", "Registration is not open yet")}
          </h1>
          <p className="discret">
            {meeting.status === "ferme"
              ? t("Merci pour votre intérêt ! Suivez le groupe WhatsApp pour les nouvelles de la rencontre.", "Thank you for your interest! Follow the WhatsApp group for news of the gathering.")
              : t("Revenez bientôt : vous serez invité ici à vous inscrire.", "Come back soon: you will be invited to register here.")}
          </p>
          <a className="bouton bouton-secondaire" href="/">
            {t("Retour à l'accueil", "Back to home")}
          </a>
        </section>
        {flyer}
      </main>
    );
  }

  return (
    <main className="page">
      <section className="rencontre-carte">
        <img className="rencontre-carte-image" src="/images/rencontre-banniere.webp" alt="" width={720} height={400} />
        <div className="rencontre-carte-corps">
          <p className="rencontre-surtitre">{t("Rencontre de clôture", "Closing gathering")}</p>
          <h1 className="rencontre-titre">« Viens ! »</h1>
          <p>{locale === "en" ? meeting.invitationEn : meeting.invitationFr}</p>
          <ul className="rencontre-infos">
            <li>
              <span aria-hidden="true">📅</span> {when}
            </li>
            <li>
              <span aria-hidden="true">📍</span> {meeting.place}
              {meeting.placeDetails && <span className="discret"> · {meeting.placeDetails}</span>}
            </li>
          </ul>
        </div>
      </section>
      <p className="discret">{t("Pour vous inscrire, répondez à ces quelques questions. Deux minutes suffisent.", "To register, answer these few questions. It takes two minutes.")}</p>
      <MeetingForm />
      {flyer}
    </main>
  );
}
