/** Le contenu de l'espace organisateur, une fois l'accès vérifié par la page /admin. */
import { AdminMembers, AdminMessages } from "@/components/AdminPanel";
import { AdminTabs } from "@/components/AdminTabs";
import { AdminMeeting } from "@/components/AdminMeeting";
import { meetingMessages } from "@/lib/rencontre";
import { getMeetingSettings, listRegistrations } from "@/lib/rencontreData";
import { FlyerMemberPicker, ReportCard, RoundNewsPreview, RoundResultsCard } from "@/components/AdminTools";
import { ParticipationChart } from "@/components/ParticipationChart";
import { SurveyResults } from "@/components/SurveyResults";
import { SURVEYS, summarize } from "@/lib/survey";
import { countSurveyParticipants, getSurveyResponses } from "@/lib/surveyData";
import { buildReport, buildRoundResults } from "@/lib/adminReport";
import { LeagueBadge } from "@/components/LeagueBadge";
import { upcomingBirthdays } from "@/lib/birthdays";
import {
  countInstalled,
  getBirthdays,
  countMembersWithReminders,
  getBoard,
  getDailyActivity,
  getFormationsByMember,
  getWhatsappNames,
  listEncouragements,
} from "@/lib/data";
import { FORMATIONS } from "@/lib/formations";
import { LEAGUES, leagueStatus, roundLabel } from "@/lib/leagues";
import { TOTAL_DAYS, dateOfDay, formatDateLong, formatDateShort, getProgramState, lastDueDay, programToday } from "@/lib/program";
import { daysSince } from "@/lib/progress";


/** Les anniversaires d'aujourd'hui jusqu'à la fin du programme, avec un flyer à créer pour chacun. */
function BirthdaysCard({
  items,
  filled,
  members,
}: {
  items: { id: number; name: string; date: string; inDays: number }[];
  filled: number;
  members: { id: number; displayName: string; whatsappName: string | null }[];
}) {
  const when = (inDays: number) => (inDays === 0 ? "aujourd'hui" : inDays === 1 ? "demain" : `dans ${inDays} jours`);
  return (
    <section className="carte pile" aria-label="Anniversaires">
      <h2 className="titre-section">Anniversaires</h2>
      <p className="discret">
        {filled === 0
          ? "Aucun membre n'a encore indiqué sa date. Ils peuvent le faire dans Réglages, rubrique « Date de naissance »."
          : `${filled} membre${filled > 1 ? "s ont" : " a"} indiqué sa date de naissance dans Réglages.`}
      </p>
      {items.length > 0 ? (
        <ul className="anniversaires">
          {items.map((item) => (
            <li key={item.id} data-aujourdhui={item.inDays === 0}>
              <div>
                <strong>{item.name}</strong>
                <span className="discret">
                  {formatDateLong(item.date)} · {when(item.inDays)}
                </span>
              </div>
              <a className="bouton bouton-secondaire" href={`/admin/anniversaire/${item.id}`}>
                Créer le flyer
              </a>
            </li>
          ))}
        </ul>
      ) : (
        filled > 0 && <p className="discret">Aucun anniversaire d&apos;ici la fin du programme.</p>
      )}
      <FlyerMemberPicker members={members} />
    </section>
  );
}

function formatInstant(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Douala", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
}

export const TABS = [
  { id: "bilan", label: "Bilan" },
  { id: "rencontre", label: "Rencontre" },
  { id: "membres", label: "Membres" },
  { id: "ligues", label: "Ligues" },
  { id: "anniversaires", label: "Anniversaires" },
  { id: "avis", label: "Avis" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

export async function AdminContent({ tab, filter, base = "/admin" }: { tab: TabId; filter?: string; base?: string }) {
  const state = getProgramState();
  const [board, remindersCount, messages, formations, installedCount, activity, whatsappNames, birthdays] = await Promise.all([
    getBoard(state),
    countMembersWithReminders(),
    listEncouragements(),
    getFormationsByMember(),
    countInstalled(),
    getDailyActivity(),
    getWhatsappNames(),
    getBirthdays(),
  ]);
  const today = programToday();
  const formationCounts = FORMATIONS.map((formation) => ({
    n: formation.n,
    count: [...formations.values()].filter((done) => done.includes(formation.n)).length,
  }));

  const report = buildReport({
    state,
    today,
    members: board.rows,
    formations: formationCounts,
    installed: installedCount,
    reminders: remindersCount,
    whatsappNames,
  });
  const upcoming = upcomingBirthdays(birthdays, today, state.phase === "after" ? today : dateOfDay(TOTAL_DAYS)).map(({ member, date, inDays }) => ({
    id: member.id,
    name: member.whatsappName ?? member.displayName,
    date,
    inDays,
  }));
  const round = leagueStatus([], state);
  const roundResults = state.phase === "active" && round.round > 1 ? buildRoundResults(board.rows, round.round, whatsappNames) : null;
  const participation = Array.from({ length: lastDueDay(state) }, (_, index) => {
    const date = dateOfDay(index + 1);
    return { day: index + 1, dateLabel: formatDateShort(date), count: activity.get(date) ?? 0 };
  });

  const ledger: { label: string; value: string | number; href?: string }[] = [
    { label: board.memberCount > 1 ? "Membres inscrits" : "Membre inscrit", value: board.memberCount },
    { label: "À jour dans leur lecture", value: board.upToDateCount },
    { label: "En retard", value: board.behindCount, href: board.behindCount > 0 ? `${base}?onglet=membres&filtre=retard` : undefined },
    { label: "Progression moyenne", value: `${board.averagePercent} %` },
    { label: "Rappels activés", value: remindersCount },
    { label: "App installée", value: installedCount },
  ];
  const flock = [...board.rows].sort((a, b) => Number(b.readToday) - Number(a.readToday) || a.displayName.localeCompare(b.displayName, "fr"));
  const unreadToday = board.memberCount - board.readTodayCount;

  const rows = board.rows
    .map((row) => ({
      id: row.id,
      displayName: row.displayName,
      daysRead: row.daysRead,
      league: row.league,
      missed: row.missed,
      readToday: row.readToday,
      lastCheckLabel: row.lastCheckDate ? `Dernier pointage ${formatDateShort(row.lastCheckDate)}` : "Aucun pointage",
      silentDays: state.phase === "before" ? 0 : daysSince(row.lastCheckDate, today),
      formations: formations.get(row.id)?.length ?? 0,
      whatsappName: whatsappNames.get(row.id) ?? null,
    }))
    .sort((a, b) => a.displayName.localeCompare(b.displayName, "fr"));

  const surveys =
    tab === "avis"
      ? await Promise.all(
          SURVEYS.map(async (survey) => {
            const [responses, participants] = await Promise.all([getSurveyResponses(survey.key), countSurveyParticipants(survey.key)]);
            return { key: survey.key, title: survey.title.fr, open: survey.isOpen(today), participants, results: summarize(survey, responses) };
          }),
        )
      : [];
  const meeting =
    tab === "rencontre"
      ? await Promise.all([getMeetingSettings(), listRegistrations()]).then(([settings, registrations]) => ({
          settings,
          messages: meetingMessages(settings, "https://exercice-de-priere.online"),
          rows: registrations.map((row) => ({
            memberId: row.memberId,
            pseudo: row.pseudo,
            status: row.status,
            fullName: row.fullName,
            phone: row.phone,
            team: row.team,
            highlight: row.highlight,
            testimony: row.testimony,
            testimonyText: row.testimonyText,
            prayer: row.prayer,
            help: row.help,
            present: Boolean(row.presentAt),
            dateLabel: formatInstant(row.createdAt),
          })),
        }))
      : null;
  const pickerMembers = rows.map((row) => ({ id: row.id, displayName: row.displayName, whatsappName: row.whatsappName }));
  const todaysBirthdays = upcoming.filter((item) => item.inDays === 0);

  return (
    <main className="page">
      <div>
        <h1 className="titre-page">Espace organisateur</h1>
        <p className="discret">{roundLabel(round)}</p>
      </div>

      <AdminTabs tabs={TABS} current={tab} base={base} badges={{ anniversaires: todaysBirthdays.length }} />

      {tab === "bilan" && (
        <>
          {state.phase === "active" && (
            <section className="carte admin-jour" aria-labelledby="admin-jour-titre">
              <h2 id="admin-jour-titre" className="admin-jour-titre">
                Jour {state.day} sur {TOTAL_DAYS}
              </h2>
              <p className="admin-jour-phrase">
                <strong>{board.readTodayCount}</strong> sur {board.memberCount} {board.readTodayCount === 1 ? "a" : "ont"} lu aujourd&apos;hui
              </p>
              <ul className="admin-troupeau">
                {flock.map((row) => (
                  <li key={row.id} data-lu={row.readToday} title={row.displayName}>
                    <span aria-hidden="true">{Array.from(row.displayName)[0]?.toUpperCase()}</span>
                    <span className="visuellement-cache">
                      {row.displayName}, {row.readToday ? "a lu" : "pas encore lu"}
                    </span>
                  </li>
                ))}
              </ul>
              {unreadToday > 0 && (
                <a className="lien-fleche" href={`${base}?onglet=membres&filtre=aujourdhui`}>
                  Voir {unreadToday > 1 ? `les ${unreadToday} qui n'ont pas encore lu` : "celui qui n'a pas encore lu"}
                </a>
              )}
            </section>
          )}
          <section className="carte admin-releve" aria-labelledby="admin-releve-titre">
            <h2 id="admin-releve-titre" className="titre-section">
              Le relevé
            </h2>
            <dl>
              {ledger.map((line) => (
                <div key={line.label}>
                  <dt>{line.href ? <a href={line.href}>{line.label}</a> : line.label}</dt>
                  <dd>{line.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          {todaysBirthdays.map((item) => (
            <a key={item.id} className="avis-lien" href={`/admin/anniversaire/${item.id}`}>
              <div>
                <strong>Anniversaire de {item.name} aujourd&apos;hui</strong>
                <span>Créer son flyer</span>
              </div>
            </a>
          ))}
          <ReportCard text={report.text} namesLine={report.namesLine} />
          <AdminMessages messages={messages.map((message) => ({ id: message.id, body: message.body, dateLabel: formatInstant(message.createdAt) }))} />
          <ParticipationChart points={participation} memberCount={board.memberCount} />
        </>
      )}

      {tab === "membres" && <AdminMembers rows={rows} initialFilter={filter} />}

      {tab === "ligues" && (
        <>
          {roundResults && <RoundResultsCard round={round.round} {...roundResults} />}
          <section className="carte pile" aria-label="Répartition par ligue">
            <h2 className="titre-section">Répartition par ligue</h2>
            <ul className="repartition">
              {LEAGUES.map((league) => {
                const count = board.leagueCounts[league.id];
                return (
                  <li key={league.id}>
                    <LeagueBadge league={league.id} size={30} />
                    <span className="repartition-nom">{league.name}</span>
                    <div className="barre" aria-hidden="true">
                      <span style={{ width: `${board.memberCount ? (count / board.memberCount) * 100 : 0}%` }} />
                    </div>
                    <strong>{count}</strong>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="carte pile" aria-label="Formations de préparation">
            <h2 className="titre-section">Formations terminées</h2>
            <ul className="repartition repartition-simple">
              {formationCounts.map((item) => (
                <li key={item.n}>
                  <span className="repartition-nom">Formation {item.n}</span>
                  <div className="barre" aria-hidden="true">
                    <span style={{ width: `${board.memberCount ? (item.count / board.memberCount) * 100 : 0}%` }} />
                  </div>
                  <strong>{item.count}</strong>
                </li>
              ))}
            </ul>
          </section>
          <RoundNewsPreview round={Math.max(2, round.round)} />
        </>
      )}

      {tab === "avis" && surveys.map((survey) => <SurveyResults key={survey.key} title={survey.title} open={survey.open} participants={survey.participants} results={survey.results} />)}

      {meeting && <AdminMeeting settings={meeting.settings} rows={meeting.rows} messages={meeting.messages} />}

      {tab === "anniversaires" && <BirthdaysCard items={upcoming} filled={birthdays.length} members={pickerMembers} />}
    </main>
  );
}
