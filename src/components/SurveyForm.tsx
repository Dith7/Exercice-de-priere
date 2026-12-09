"use client";

import { type FormEvent, useState, useTransition } from "react";
import { answerSurvey } from "@/app/(app)/actions";
import { type AnswerValue, type Answers, type Question, TEXT_MAX, type UsageAnswer, getSurvey, isShown } from "@/lib/survey";
import { reloadIfAppUpdated } from "./appUpdate";
import { CheckIcon } from "./icons";
import { useLocale, useT } from "./LocaleProvider";

function Etoiles({ value, onChange, label }: { value: number | undefined; onChange: (n: number) => void; label: string }) {
  return (
    <div className="sondage-etoiles" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} / 5`} data-pleine={value !== undefined && n <= value} onClick={() => onChange(n)}>
          ★
        </button>
      ))}
    </div>
  );
}

/** Une réponse manquante à une question obligatoire ? */
function manque(question: Question, value: AnswerValue | undefined): boolean {
  if (!question.required) return false;
  if (question.kind === "usage") { const u = value as UsageAnswer | undefined; return !u || (u.used && !u.rating); }
  if (question.kind === "multi") return !Array.isArray(value) || value.length === 0;
  return value === undefined || value === "";
}

export function SurveyForm({ surveyKey }: { surveyKey: string }) {
  const t = useT();
  const locale = useLocale();
  const survey = getSurvey(surveyKey);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();
  if (!survey) return null;

  const set = (id: string, value: AnswerValue | undefined) => {
    setError(null);
    setAnswers((current) => {
      const next = { ...current };
      if (value === undefined) delete next[id];
      else next[id] = value;
      return next;
    });
  };
  const visibles = survey.questions.filter((question) => isShown(question, answers));
  const missing = visibles.filter((question) => manque(question, answers[question.id]));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!survey) return;
    if (missing.length > 0) {
      setError(t(`Il manque une réponse : « ${missing[0].label.fr} »`, `One answer is missing: “${missing[0].label.en}”`));
      const bloc = document.getElementById(`q-${missing[0].id}`);
      bloc?.scrollIntoView({ behavior: "smooth", block: "center" });
      bloc?.querySelector<HTMLElement>("input, button, textarea")?.focus({ preventScroll: true });
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = await answerSurvey({ survey: survey.key, answers });
        if (result.ok) setDone(true);
        else setError(t(result.error, "Your answers could not be saved. Try again."));
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError(t("Pas de connexion. Réessayez.", "No connection. Try again."));
      }
    });
  }

  if (done) {
    return (
      <section className="carte pile sondage-merci" role="status">
        <span className="sondage-merci-icone">
          <CheckIcon size={28} />
        </span>
        <h1 className="titre-section">{t("Merci pour votre avis !", "Thank you for your feedback!")}</h1>
        <p className="discret">{t("Votre réponse est enregistrée, de façon anonyme.", "Your answer has been saved anonymously.")}</p>
        <a className="bouton" href="/">
          {t("Retour à l'accueil", "Back to home")}
        </a>
      </section>
    );
  }

  return (
    <form className="sondage" onSubmit={submit} noValidate>
      <header className="carte pile">
        <h1 className="titre-section">{survey.title[locale]}</h1>
        <p>{survey.intro[locale]}</p>
        <p className="discret">{t(`Environ ${survey.minutes} minutes.`, `About ${survey.minutes} minutes.`)}</p>
      </header>

      {visibles.map((question, index) => {
        const value = answers[question.id];
        const titre = (
          <h2 className="sondage-question" id={`t-${question.id}`}>
            <span className="sondage-numero">{index + 1}</span>
            {question.label[locale]} {!question.required && <span className="facultatif">{t("facultatif", "optional")}</span>}
          </h2>
        );
        return (
          <div key={question.id} id={`q-${question.id}`} className="carte pile sondage-bloc" role="group" aria-labelledby={`t-${question.id}`}>
            {titre}
            {(question.kind === "choice" || question.kind === "multi") && (
              <div className="sondage-choix">
                {question.options.map((option) => {
                  const multi = question.kind === "multi";
                  const checked = multi ? Array.isArray(value) && value.includes(option.id) : value === option.id;
                  return (
                    <label key={option.id} data-coche={checked}>
                      <input
                        type={multi ? "checkbox" : "radio"}
                        name={question.id}
                        checked={checked}
                        onChange={() => {
                          if (!multi) return set(question.id, option.id);
                          const list = Array.isArray(value) ? value : [];
                          const next = checked ? list.filter((id) => id !== option.id) : [...list, option.id];
                          set(question.id, next.length ? next : undefined);
                        }}
                      />
                      {option.label[locale]}
                    </label>
                  );
                })}
                {question.kind === "multi" && <p className="discret">{t("Plusieurs choix possibles.", "You can pick several.")}</p>}
              </div>
            )}
            {question.kind === "rating" && <Etoiles value={value as number | undefined} onChange={(n) => set(question.id, n)} label={question.label[locale]} />}
            {question.kind === "nps" && (
              <div className="sondage-nps">
                <div role="radiogroup" aria-label={question.label[locale]}>
                  {Array.from({ length: 11 }, (_, n) => (
                    <button key={n} type="button" role="radio" aria-checked={value === n} data-coche={value === n} onClick={() => set(question.id, n)}>
                      {n}
                    </button>
                  ))}
                </div>
                <p className="sondage-nps-bornes discret" aria-hidden="true">
                  <span>{t("Pas du tout", "Not at all")}</span>
                  <span>{t("Certainement", "Definitely")}</span>
                </p>
              </div>
            )}
            {question.kind === "usage" && (
              <div className="sondage-usage">
                <div className="sondage-choix sondage-choix-ligne">
                  {[
                    { used: true, label: t("Je l'ai utilisé", "I used it") },
                    { used: false, label: t("Pas utilisé", "Didn't use it") },
                  ].map((choice) => {
                    const u = value as UsageAnswer | undefined;
                    const checked = u !== undefined && u.used === choice.used;
                    return (
                      <label key={String(choice.used)} data-coche={checked}>
                        <input type="radio" name={question.id} checked={checked} onChange={() => set(question.id, choice.used ? { used: true, rating: u?.used ? u.rating : undefined } : { used: false })} />
                        {choice.label}
                      </label>
                    );
                  })}
                </div>
                {(value as UsageAnswer | undefined)?.used && (
                  <Etoiles value={(value as UsageAnswer).rating} onChange={(n) => set(question.id, { used: true, rating: n })} label={t("Votre note", "Your rating")} />
                )}
              </div>
            )}
            {question.kind === "text" && (
              <label className="champ">
                <span className="visuellement-masque">{question.label[locale]}</span>
                <textarea rows={3} maxLength={TEXT_MAX} value={typeof value === "string" ? value : ""} onChange={(event) => set(question.id, event.target.value || undefined)} />
              </label>
            )}
          </div>
        );
      })}

      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}
      <button className="bouton" type="submit" disabled={pending}>
        {pending ? t("Envoi…", "Sending…") : t("Envoyer mes réponses", "Send my answers")}
      </button>
      <p className="discret sondage-anonyme">{t("Anonyme : votre nom n'est pas enregistré avec vos réponses.", "Anonymous: your name is not stored with your answers.")}</p>
    </form>
  );
}
