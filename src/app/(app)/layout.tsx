import type { ReactNode } from "react";
import { BottomNav, OfflineBanner, RefreshOnResume } from "@/components/AppChrome";
import { AccountMenu } from "@/components/AccountMenu";
import { EncouragementToast } from "@/components/EncouragementToast";
import { GuidedTour } from "@/components/GuidedTour";
import { InstallState } from "@/components/InstallState";
import { OfflinePages } from "@/components/OfflinePages";
import { type Tip, TimedTips } from "@/components/TimedTips";
import { BirthdayGreeting } from "@/components/BirthdayGreeting";
import { RoundNewsDialog } from "@/components/RoundNewsDialog";
import { SurveyInvite } from "@/components/SurveyInvite";
import { MeetingInvite } from "@/components/MeetingInvite";
import { meetingWhen } from "@/lib/rencontre";
import { getMeetingSettings, getRegistration } from "@/lib/rencontreData";
import { openSurvey } from "@/lib/survey";
import { hasAnswered } from "@/lib/surveyData";
import { isBirthdayOn } from "@/lib/birthdays";
import { getLatestEncouragement, getMemberChecks } from "@/lib/data";
import { FORMATIONS, isFormationOpen } from "@/lib/formations";
import { TOTAL_DAYS, type ProgramState, getProgramState, programToday } from "@/lib/program";
import type { Locale, Translate } from "@/lib/i18n";
import { leagueStatus, roundNews } from "@/lib/leagues";
import { shareCardData, shareText } from "@/lib/progress";
import { getLocale } from "@/lib/locale";
import { sceneOfDay } from "@/lib/scenes";
import { isAdminPseudo, requireMember } from "@/lib/session";

function buildTips(t: Translate): Tip[] {
  const tips: Tip[] = [];
  if (process.env.CALENDAR_PDF_URL) {
    tips.push({
      id: "calendrier",
      title: t("Envie de suivre aussi sur papier ?", "Want to follow on paper too?"),
      text: t("Téléchargez le calendrier à imprimer chez vous.", "Download the calendar to print at home (in French)."),
      action: t("Télécharger", "Download"),
      href: process.env.CALENDAR_PDF_URL,
      download: true,
    });
  }
  if (process.env.WHATSAPP_GROUP_URL) {
    tips.push({
      id: "communaute",
      title: t("Rejoindre la communauté ?", "Join the community?"),
      text: t("Retrouvez les autres lecteurs dans le groupe WhatsApp.", "Meet the other readers in the WhatsApp group."),
      action: t("Rejoindre", "Join"),
      href: process.env.WHATSAPP_GROUP_URL,
    });
  }
  if (process.env.BIBLE_APP_URL) {
    tips.push({
      id: "bible",
      title: t("Toute la Bible sur votre téléphone ?", "The whole Bible on your phone?"),
      text: t(
        "Le passage du jour se lit ici. Pour toute la Bible, téléchargez l'application Bethel.",
        "Today's passage is here. For the whole Bible, download the Bethel app.",
      ),
      action: t("Télécharger", "Download"),
      href: process.env.BIBLE_APP_URL,
    });
  }
  return tips;
}

/** La lecture du jour et celle du lendemain restent disponibles sans Internet. */
function readingDaysFor(state: ProgramState): number[] {
  if (state.phase === "after") return [];
  const today = state.phase === "active" ? state.day : 1;
  return [today, today + 1].filter((day) => day <= TOTAL_DAYS);
}

/** Avant le lancement, les formations ouvertes restent lisibles sans Internet. Ensuite, seules celles déjà visitées. */
function formationPagesFor(state: ProgramState): string[] {
  if (state.phase !== "before") return [];
  const today = programToday();
  return ["/formations", ...FORMATIONS.filter((formation) => isFormationOpen(formation, today)).map((formation) => `/formations/${formation.n}`)];
}

/** Le résultat de la manche précédente, montré une fois au début de chaque manche, quelle que soit la page. */
async function RoundNewsFor({ member, state, locale }: { member: { id: number; displayName: string }; state: ProgramState; locale: Locale }) {
  if (state.phase !== "active") return null;
  const { checked, pointDays } = await getMemberChecks(member.id);
  const status = leagueStatus(pointDays, state, locale);
  const news = roundNews(status, locale);
  if (!news || !status.previousLeague) return null;
  const promotion = locale === "en" ? `I moved up to the ${status.leagueName} league!` : `Je monte en ligue ${status.leagueName} !`;
  return (
    <RoundNewsDialog
      memberId={member.id}
      round={status.round}
      league={status.league}
      previousLeague={status.previousLeague}
      news={news}
      share={{ data: shareCardData(member.displayName, state, checked, status), text: `${promotion} ${shareText(state, checked, locale)}` }}
    />
  );
}

export default async function AppLayout({ children }: { children: ReactNode }) {
  const member = await requireMember();
  const encouragement = await getLatestEncouragement();
  const state = getProgramState();
  const locale = await getLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const survey = openSurvey(programToday());
  const surveyPending = survey && !(await hasAnswered(member.id, survey.key)) ? survey : null;
  const lus = (await getMemberChecks(member.id)).checked.size;
  const meeting = await getMeetingSettings();
  const inviteToMeeting = meeting.status === "ouvert" && !(await getRegistration(member.id));
  return (
    <>
      <OfflineBanner />
      <header className="entete">
        <a className="entete-marque" href="/">
          <img src="/images/embleme.webp" alt="" width={72} height={26} />
          Exercice de Prière
        </a>
        <AccountMenu
          name={member.displayName}
          lus={lus}
          total={TOTAL_DAYS}
          admin={isAdminPseudo(member.pseudo)}
          installed={Boolean(member.installedAt)}
          liens={{ bible: process.env.BIBLE_APP_URL, groupe: process.env.WHATSAPP_GROUP_URL, support: process.env.SUPPORT_WHATSAPP_URL }}
        />
      </header>
      {children}
      <BottomNav sceneDuJour={state.phase === "active" ? (sceneOfDay(state.day, state, locale)?.day ?? null) : null} />
      <RefreshOnResume />
      <OfflinePages readingDays={readingDaysFor(state)} formationPages={formationPagesFor(state)} />
      <InstallState installed={Boolean(member.installedAt)} />
      <GuidedTour beforeStart={state.phase === "before"} />
      <TimedTips tips={buildTips(t)} />
      {encouragement && <EncouragementToast id={encouragement.id} body={encouragement.body} />}
      <RoundNewsFor member={member} state={state} locale={locale} />
      {surveyPending && <SurveyInvite memberId={member.id} surveyKey={surveyPending.key} title={surveyPending.title[locale]} minutes={surveyPending.minutes} />}
      {inviteToMeeting && <MeetingInvite memberId={member.id} when={meetingWhen(meeting, locale)} place={meeting.place} />}
      {isBirthdayOn(member.birthday, programToday()) && (
        <BirthdayGreeting memberId={member.id} name={member.displayName} year={Number(programToday().slice(0, 4))} />
      )}
    </>
  );
}
