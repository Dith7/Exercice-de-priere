"use client";

import { type FormEvent, useState, useTransition } from "react";
import { declineMeeting, registerForMeeting } from "@/app/(app)/actions";
import { HELP_OPTIONS, NO_TEAM, TEAMS } from "@/lib/rencontre";
import { reloadIfAppUpdated } from "./appUpdate";
import { ShareIcon } from "./icons";
import { drawInvitationCard } from "./invitationCard";
import { useLocale, useT } from "./LocaleProvider";
import { type ShareRequest, ShareSheet } from "./ShareSheet";

export type MeetingAnswers = {
  fullName: string;
  phone: string;
  team: string;
  highlight: string;
  testimony: boolean | null;
  testimonyText: string;
  prayer: string;
  help: string[];
};

const EMPTY: MeetingAnswers = { fullName: "", phone: "", team: "", highlight: "", testimony: null, testimonyText: "", prayer: "", help: [] };

/** Le formulaire d'inscription, aussi utilisé pour modifier une inscription. */
export function MeetingForm({ initial, editing, onDone }: { initial?: MeetingAnswers; editing?: boolean; onDone?: () => void }) {
  const t = useT();
  const [answers, setAnswers] = useState<MeetingAnswers>(initial ?? EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof MeetingAnswers>(key: K, value: MeetingAnswers[K]) => {
    setError(null);
    setAnswers((current) => ({ ...current, [key]: value }));
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    if (answers.fullName.trim().length < 3) return setError(t("Indiquez votre nom et votre prénom.", "Please enter your first and last name."));
    if (!/^\+?[\d\s().-]{8,}$/.test(answers.phone.trim())) return setError(t("Indiquez un numéro de téléphone valide.", "Please enter a valid phone number."));
    if (!answers.team) return setError(t("Indiquez votre team.", "Please choose your team."));
    if (answers.testimony === null) return setError(t("Dites-nous si vous souhaitez partager un témoignage.", "Tell us whether you would like to share a testimony."));
    startTransition(async () => {
      try {
        const result = await registerForMeeting({ ...answers, testimony: answers.testimony });
        if (result.ok) {
          onDone?.();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else setError(t(result.error, "Your registration could not be saved. Try again."));
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError(t("Pas de connexion. Réessayez.", "No connection. Try again."));
      }
    });
  }

  return (
    <form className="sondage" onSubmit={submit} noValidate>
      <div className="carte pile sondage-bloc">
        <h2 className="sondage-question">
          <span className="sondage-numero">1</span>
          {t("Vos coordonnées", "Your details")}
        </h2>
        <label className="champ">
          <span>{t("Nom et prénom", "First and last name")}</span>
          <input autoComplete="name" maxLength={80} value={answers.fullName} onChange={(event) => set("fullName", event.target.value)} />
        </label>
        <label className="champ">
          <span>{t("Téléphone (WhatsApp de préférence)", "Phone (WhatsApp if possible)")}</span>
          <input type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder="6XX XX XX XX" value={answers.phone} onChange={(event) => set("phone", event.target.value)} />
        </label>
      </div>


      <div className="carte pile sondage-bloc" role="group" aria-labelledby="q-team">
        <h2 className="sondage-question" id="q-team">
          <span className="sondage-numero">2</span>
          {t("Votre team", "Your team")}
        </h2>
        <div className="sondage-choix">
          {[...TEAMS.map((team) => ({ id: team.id as string, label: team.label })), { id: NO_TEAM, label: t("Je ne fais partie d'aucune team", "I'm not in any team") }].map((choice) => (
            <label key={choice.id} data-coche={answers.team === choice.id}>
              <input type="radio" name="team" checked={answers.team === choice.id} onChange={() => set("team", choice.id)} />
              {choice.label}
            </label>
          ))}
        </div>
      </div>
      <div className="carte pile sondage-bloc">
        <h2 className="sondage-question">
          <span className="sondage-numero">3</span>
          {t("Quel passage ou quelle vidéo vous a le plus marqué pendant ces 45 jours ?", "Which passage or video touched you most during these 45 days?")}{" "}
          <span className="facultatif">{t("facultatif", "optional")}</span>
        </h2>
        <label className="champ">
          <span className="visuellement-masque">{t("Votre réponse", "Your answer")}</span>
          <textarea rows={3} maxLength={500} value={answers.highlight} onChange={(event) => set("highlight", event.target.value)} />
        </label>
      </div>

      <div className="carte pile sondage-bloc" role="group" aria-labelledby="q-temoignage">
        <h2 className="sondage-question" id="q-temoignage">
          <span className="sondage-numero">4</span>
          {t("Souhaitez-vous partager un bref témoignage pendant la rencontre ?", "Would you like to share a short testimony during the gathering?")}
        </h2>
        <div className="sondage-choix sondage-choix-ligne">
          {[
            { value: true, label: t("Oui", "Yes") },
            { value: false, label: t("Non", "No") },
          ].map((choice) => (
            <label key={String(choice.value)} data-coche={answers.testimony === choice.value}>
              <input type="radio" name="temoignage" checked={answers.testimony === choice.value} onChange={() => set("testimony", choice.value)} />
              {choice.label}
            </label>
          ))}
        </div>
        {answers.testimony && (
          <label className="champ">
            <span>{t("En quelques mots, de quoi aimeriez-vous témoigner ?", "In a few words, what would you like to share?")}</span>
            <textarea rows={3} maxLength={500} value={answers.testimonyText} onChange={(event) => set("testimonyText", event.target.value)} />
          </label>
        )}
      </div>

      <div className="carte pile sondage-bloc">
        <h2 className="sondage-question">
          <span className="sondage-numero">5</span>
          {t("Avez-vous un sujet de prière à confier aux organisateurs ?", "Do you have a prayer request for the organisers?")}{" "}
          <span className="facultatif">{t("facultatif", "optional")}</span>
        </h2>
        <label className="champ">
          <span className="visuellement-masque">{t("Votre sujet de prière", "Your prayer request")}</span>
          <textarea rows={3} maxLength={1000} value={answers.prayer} onChange={(event) => set("prayer", event.target.value)} />
        </label>
        <p className="discret">{t("Seuls les organisateurs le liront.", "Only the organisers will read it.")}</p>
      </div>

      <div className="carte pile sondage-bloc" role="group" aria-labelledby="q-aide">
        <h2 className="sondage-question" id="q-aide">
          <span className="sondage-numero">6</span>
          {t("Voulez-vous participer à l'organisation ?", "Would you like to take part in the organisation?")} <span className="facultatif">{t("facultatif", "optional")}</span>
        </h2>
        <div className="sondage-choix">
          {HELP_OPTIONS.map((option) => {
            const checked = answers.help.includes(option.id);
            return (
              <label key={option.id} data-coche={checked}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => set("help", checked ? answers.help.filter((id) => id !== option.id) : [...answers.help, option.id])}
                />
                {t(option.fr, option.en)}
              </label>
            );
          })}
          <p className="discret">{t("Choisissez où vous aimeriez servir, plusieurs choix possibles. Rien de coché : pas de souci !", "Choose where you would like to serve, you can pick several. Nothing ticked: no problem!")}</p>
        </div>
      </div>

      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}
      <button className="bouton" type="submit" disabled={pending}>
        {pending ? t("Envoi…", "Sending…") : editing ? t("Enregistrer les modifications", "Save changes") : t("Je m'inscris", "Count me in")}
      </button>
      {editing && onDone && (
        <button type="button" className="bouton bouton-secondaire" onClick={onDone}>
          {t("Annuler les modifications", "Discard changes")}
        </button>
      )}
    </form>
  );
}

/** Ce que voit un inscrit : sa carte d'invitation, et tant que c'est ouvert, de quoi modifier ou annuler. */
export function MeetingRegistered({ answers, when, place, placeDetails, open }: { answers: MeetingAnswers; when: string; place: string; placeDetails: string | null; open: boolean }) {
  const t = useT();
  const locale = useLocale();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [request, setRequest] = useState<ShareRequest | null>(null);

  if (editing) return <MeetingForm initial={answers} editing onDone={() => setEditing(false)} />;

  function cancel() {
    startTransition(async () => {
      try {
        const result = await declineMeeting("annule");
        if (!result.ok) setError(t(result.error, "Your cancellation could not be saved. Try again."));
      } catch {
        setError(t("Pas de connexion. Réessayez.", "No connection. Try again."));
      }
    });
  }

  function share() {
    setRequest({
      label: t("Ma carte d'invitation", "My invitation card"),
      fileName: "invitation-viens.png",
      text: t(`Je serai à la rencontre « Viens ! », ${when}. Et vous ?`, `I'll be at the “Viens !” gathering, ${when}. Will you?`),
      width: 1080,
      height: 1350,
      draw: () => drawInvitationCard({ name: answers.fullName, when, place, locale }),
    });
  }

  return (
    <>
      <section className="rencontre-carte" aria-labelledby="rencontre-carte-titre">
        <img className="rencontre-carte-image" src="/images/rencontre-banniere.webp" alt="" width={720} height={400} />
        <div className="rencontre-carte-corps">
          <p className="rencontre-surtitre">{t("Carte d'invitation", "Invitation card")}</p>
          <h1 id="rencontre-carte-titre" className="rencontre-titre">
            « Viens ! »
          </h1>
          <p className="rencontre-attendu">
            {t("Vous êtes attendu·e,", "You are expected,")}
            <strong>{answers.fullName}</strong>
          </p>
          <ul className="rencontre-infos">
            <li>
              <span aria-hidden="true">📅</span> {when}
            </li>
            <li>
              <span aria-hidden="true">📍</span> {place}
              {placeDetails && <span className="discret"> · {placeDetails}</span>}
            </li>
          </ul>
          <p className="rencontre-verset">« {t("L'Esprit et l'épouse disent : Viens.", "The Spirit and the bride say, Come.")} » {t("Apocalypse 22.17", "Revelation 22:17")}</p>
        </div>
      </section>
      <button type="button" className="bouton" onClick={share}>
        <ShareIcon />
        {t("Enregistrer ou partager ma carte", "Save or share my card")}
      </button>
      {open ? (
        <section className="carte pile">
          <h2 className="titre-section">{t("Votre inscription", "Your registration")}</h2>
          {!answers.team && (
            <p className="alerte" role="status">
              {t("Nouveau : indiquez votre team. Touchez « Modifier mes réponses ».", "New: please tell us your team. Tap “Change my answers”.")}
            </p>
          )}
          <p className="discret">{t("Vous pouvez modifier vos réponses ou annuler tant que les inscriptions sont ouvertes.", "You can change your answers or cancel while registration is open.")}</p>
          <button type="button" className="bouton bouton-secondaire" onClick={() => setEditing(true)}>
            {t("Modifier mes réponses", "Change my answers")}
          </button>
          {confirming ? (
            <div className="pile rencontre-confirmer">
              <p>{t("Vous ne viendrez pas ? Votre inscription sera annulée.", "Not coming? Your registration will be cancelled.")}</p>
              <button type="button" className="bouton bouton-danger" onClick={cancel} disabled={pending}>
                {pending ? t("Un instant…", "One moment…") : t("Oui, annuler mon inscription", "Yes, cancel my registration")}
              </button>
              <button type="button" className="bouton-texte" onClick={() => setConfirming(false)}>
                {t("Non, je garde ma place", "No, keep my place")}
              </button>
            </div>
          ) : (
            <button type="button" className="bouton-texte" onClick={() => setConfirming(true)}>
              {t("Annuler mon inscription", "Cancel my registration")}
            </button>
          )}
          {error && (
            <p className="alerte" role="alert">
              {error}
            </p>
          )}
        </section>
      ) : (
        <p className="discret">{t("Les inscriptions sont closes : votre place est bien réservée.", "Registration is closed: your place is reserved.")}</p>
      )}
      <ShareSheet request={request} onClose={() => setRequest(null)} />
    </>
  );
}
