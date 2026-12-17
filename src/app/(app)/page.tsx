import { Countdown } from "@/components/Countdown";
import { FilDor } from "@/components/FilDor";
import { FormationsCard } from "@/components/FormationsCard";
import { BookIcon, CheckIcon, ChevronIcon } from "@/components/icons";
import { LeagueCard } from "@/components/LeagueCard";
import { LeagueLine } from "@/components/LeagueLine";
import { ReadButton } from "@/components/ReadButton";
import { ReminderToggle } from "@/components/ReminderToggle";
import { VerseOfDayCard } from "@/components/VerseOfDayCard";
import { Resources } from "@/components/Resources";
import { SceneLigne } from "@/components/SceneCard";
import { ShareProgress } from "@/components/ShareProgress";
import { SurveyCard } from "@/components/SurveyCard";
import { MeetingCard } from "@/components/MeetingCard";
import { meetingWhen } from "@/lib/rencontre";
import { getMeetingSettings, getRegistration } from "@/lib/rencontreData";
import { getFormationsDone, getMemberChecks, getReading } from "@/lib/data";
import { type LeagueStatus, leagueStatus } from "@/lib/leagues";
import { TOTAL_DAYS, type ProgramState, dateOfDay, formatDateLong, getProgramState, programToday } from "@/lib/program";
import { computeStreak, missedDays, percentRead, shareCardData, shareText } from "@/lib/progress";
import { type Locale, passageLabel, translator } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { sceneOfDay } from "@/lib/scenes";
import { requireMember } from "@/lib/session";
import { verseOfDay } from "@/lib/verseOfDay";
import { openSurvey } from "@/lib/survey";
import { hasAnswered } from "@/lib/surveyData";

function Share({ name, state, checked, status, locale }: { name: string; state: ProgramState; checked: ReadonlySet<number>; status: LeagueStatus; locale: Locale }) {
  return <ShareProgress text={shareText(state, checked, locale)} data={shareCardData(name, state, checked, status)} />;
}

export default async function HomePage() {
  const member = await requireMember();
  const state = getProgramState();
  const { checked, pointDays } = await getMemberChecks(member.id);
  const locale = await getLocale();
  const t = translator(locale);
  const status = leagueStatus(pointDays, state, locale);
  const publicKey = process.env.VAPID_PUBLIC_KEY ?? "";
  const survey = openSurvey(programToday());
  const surveyCard = survey && !(await hasAnswered(member.id, survey.key)) ? <SurveyCard title={survey.title[locale]} minutes={survey.minutes} /> : null;
  const [meeting, registration] = await Promise.all([getMeetingSettings(), getRegistration(member.id)]);
  const meetingCard = <MeetingCard status={meeting.status} registration={registration?.status ?? null} when={meetingWhen(meeting, locale)} t={t} />;

  if (state.phase === "before") {
    const [first, formationsDone] = await Promise.all([getReading(1), getFormationsDone(member.id)]);
    return (
      <main className="page">
        <p className="salut">{t("Bonjour", "Hello")}, {member.displayName}</p>
        <div className="inscription" role="status">
          <span className="inscription-icone">
            <CheckIcon size={20} />
          </span>
          <div>
            <strong>{t("Inscription confirmée", "Registration confirmed")}</strong>
            <p>
              {t(`Rendez-vous le ${formatDateLong(dateOfDay(1))} pour le premier passage.`, `See you on ${formatDateLong(dateOfDay(1), locale)} for the first passage.`)}
            </p>
          </div>
        </div>
        <section className="jour">
          <p className="jour-numero">{t("Le programme commence bientôt", "The programme starts soon")}</p>
          <Countdown initialNow={Date.now()} />
          <div>
            <p className="jour-date">
              {t("Jour 1", "Day 1")}, {formatDateLong(dateOfDay(1), locale)}
            </p>
            <h1 className="jour-passage">{passageLabel(first.passage, locale)}</h1>
          </div>
          <a className="bouton-lecture" href="/lire/1">
            <BookIcon />
            {t("Lire le passage", "Read the passage")}
          </a>
        </section>
        <FormationsCard done={formationsDone} locale={locale} />
        <ReminderToggle publicKey={publicKey} compact />
        <LeagueCard status={status} hasMissed={false} locale={locale} />
        <Resources whatsapp locale={locale} />
        <a className="bouton bouton-secondaire" href="/installer">
          {t("Installer l'app sur mon téléphone", "Install the app on my phone")}
        </a>
      </main>
    );
  }

  if (state.phase === "after") {
    const missed = missedDays(checked, state);
    const firstMissed = missed.length > 0 ? await getReading(missed[0]) : null;
    return (
      <main className="page">
        <section className="jour">
          <p className="jour-numero">{t("Programme terminé", "Programme complete")}</p>
          <h1 className="jour-passage">
            {checked.size === TOTAL_DAYS ? t("Bravo, vous avez tout lu !", "Well done, you read it all!") : t("Merci d'avoir participé !", "Thank you for taking part!")}
          </h1>
          <p className="jour-date">
            {t(
              `${checked.size} jours lus sur ${TOTAL_DAYS}, soit ${percentRead(checked.size)} % du Nouveau Testament.`,
              `${checked.size} days read out of ${TOTAL_DAYS}, that is ${percentRead(checked.size)}% of the New Testament.`,
            )}
          </p>
        </section>
        {meetingCard}
        {surveyCard}
        <FilDor checked={checked} currentDay={TOTAL_DAYS} finished streak={0} t={t} />
        <LeagueCard status={status} hasMissed={missed.length > 0} locale={locale} />
        {firstMissed && (
          <a className="avis-lien" href={`/lire/${firstMissed.day}`}>
            <div>
              <strong>
                {missed.length === 1 ? t("Il reste 1 jour à lire", "1 day left to read") : t(`Il reste ${missed.length} jours à lire`, `${missed.length} days left to read`)}
              </strong>
              <span>
                {missed.length === 1 ? t("Lire", "Read") : t("Commencer par", "Start with")} {passageLabel(firstMissed.passage, locale)}
              </span>
            </div>
            <ChevronIcon />
          </a>
        )}
        <Share name={member.displayName} state={state} checked={checked} status={status} locale={locale} />
        <Resources whatsapp locale={locale} />
      </main>
    );
  }

  const reading = await getReading(state.day);
  const missed = missedDays(checked, state);
  const verse = verseOfDay(state.day, locale);
  const scene = sceneOfDay(state.day, state, locale);
  const firstMissed = missed.length > 0 ? await getReading(missed[0]) : null;
  return (
    <main className="page">
      <p className="salut">{t("Bonjour", "Hello")}, {member.displayName}</p>
      <FilDor checked={checked} currentDay={state.day} streak={computeStreak(checked, state.day)} t={t} />
      <section className="jour">
        <p className="jour-numero">{t(`Jour ${state.day} sur ${TOTAL_DAYS}`, `Day ${state.day} of ${TOTAL_DAYS}`)}</p>
        <div>
          <p className="jour-date">{formatDateLong(reading.date, locale)}</p>
          <h1 className="jour-passage">{passageLabel(reading.passage, locale)}</h1>
        </div>
        <a className="bouton-lecture" href={`/lire/${state.day}`}>
          <BookIcon />
          {t("Lire le passage", "Read the passage")}
        </a>
        {scene && <SceneLigne scene={scene} locale={locale} groupUrl={process.env.WHATSAPP_GROUP_URL} />}
        <ReadButton day={state.day} checked={checked.has(state.day)} />
      </section>

      {firstMissed && (
        <a className="avis-lien" href={`/lire/${firstMissed.day}`}>
          <div>
            <strong>
              {missed.length === 1
                ? t(`Rattraper le jour ${firstMissed.day}`, `Catch up on day ${firstMissed.day}`)
                : t(`${missed.length} jours à rattraper`, `${missed.length} days to catch up`)}
            </strong>
            <span>
              {missed.length === 1 ? t("Lire", "Read") : t("Commencer par", "Start with")} {passageLabel(firstMissed.passage, locale)}
            </span>
          </div>
          <ChevronIcon />
        </a>
      )}

      {meetingCard}
      {surveyCard}
      <LeagueLine status={status} locale={locale} />
      {verse && <VerseOfDayCard verse={verse} />}
      <details className="plus">
        <summary>{t("Rappels, partage et ressources", "Reminders, sharing and resources")}</summary>
        <div className="pile">
          <ReminderToggle publicKey={publicKey} compact />
          {checked.size > 0 && <Share name={member.displayName} state={state} checked={checked} status={status} locale={locale} />}
          <Resources whatsapp locale={locale} />
        </div>
      </details>
    </main>
  );
}
