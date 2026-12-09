/** La fiche d'un membre, une fois l'accès organisateur vérifié par la page. */
import { notFound } from "next/navigation";
import { MemberEditor, PinReset } from "@/components/AdminTools";
import { Avatar } from "@/components/Avatar";
import { getMemberDetail } from "@/lib/data";
import { FORMATIONS } from "@/lib/formations";
import { ROUND_LENGTH, leagueStatus, pointDayFor } from "@/lib/leagues";
import { parseBirthday } from "@/lib/birthdays";
import { TOTAL_DAYS, dateOfDay, formatDateLong, formatDateShort, formatDayMonth, getProgramState, lastDueDay, programToday } from "@/lib/program";
import { computeStreak, daysSince, missedDays } from "@/lib/progress";
import { isAdminPseudo } from "@/lib/session";

const dateOf = (instant: Date) => instant.toLocaleDateString("fr-CA", { timeZone: "Africa/Douala" });
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

export async function MemberDetail({ id, base = "/admin" }: { id: number; base?: string }) {
  const detail = await getMemberDetail(id);
  if (!detail) notFound();

  const { member, checks, formations, devices } = detail;
  const state = getProgramState();
  const today = programToday();
  const due = lastDueDay(state);
  const checked = new Set(checks.map((check) => check.day));
  const checkedOn = new Map(checks.map((check) => [check.day, check.date]));
  const status = leagueStatus(
    checks.map((check) => pointDayFor(check.day, check.date)),
    state,
  );
  const lastCheck = checks.reduce<string | null>((latest, check) => (latest && latest > check.date ? latest : check.date), null);
  const since = daysSince(lastCheck, today);
  const missed = missedDays(checked, state);
  const streak = computeStreak(checked, due);

  const ledger: { label: string; value: string }[] = [
    { label: "Jours lus", value: `${checked.size} sur ${TOTAL_DAYS}` },
    { label: "Série en cours", value: streak > 0 ? pluriel(streak, "jour") : "aucune" },
    { label: "En retard", value: missed.length > 0 ? pluriel(missed.length, "jour") : "à jour" },
    {
      label: "Dernier pointage",
      value: !lastCheck ? "jamais" : since === 0 ? "aujourd'hui" : since === 1 ? "hier" : `il y a ${since} jours`,
    },
    { label: `Ligue ${status.leagueName}`, value: `${pluriel(status.points, "point")} cette manche` },
  ];

  const cellState = (day: number) => {
    if (checked.has(day)) return day > due ? "avance" : "lu";
    if (day < due || (day === due && state.phase === "after")) return "manque";
    return day === due ? "aujourdhui" : "avenir";
  };
  const cellLabel = (day: number) => {
    const date = checkedOn.get(day);
    const base = `Jour ${day}, ${formatDateShort(dateOfDay(day))}`;
    if (date) return `${base} : coché le ${formatDateShort(date)}${date > dateOfDay(day) ? " (rattrapé)" : date < dateOfDay(day) ? " (en avance)" : ""}`;
    return `${base} : ${cellState(day) === "avenir" || cellState(day) === "aujourdhui" ? "à venir" : "pas coché"}`;
  };
  const manches = Array.from({ length: TOTAL_DAYS / ROUND_LENGTH }, (_, index) =>
    Array.from({ length: ROUND_LENGTH }, (_, d) => index * ROUND_LENGTH + d + 1),
  );
  const birthday = member.birthday && parseBirthday(member.birthday) ? formatDayMonth(`2024-${member.birthday}`) : null;

  return (
    <main className="page">
      <a className="lien-retour" href={`${base}?onglet=membres`}>
        ← Les membres
      </a>
      <header className="fiche-tete">
        <Avatar name={member.displayName} league={status.league} />
        <div>
          <h1 className="titre-page">{member.displayName}</h1>
          <p className="discret">
            Pseudo « {member.pseudo} », inscrit le {formatDateLong(dateOf(member.createdAt))}.
          </p>
          {member.whatsappName && <p className="discret">Sur WhatsApp : {member.whatsappName}</p>}
        </div>
      </header>

      <section className="carte admin-releve" aria-labelledby="fiche-releve">
        <h2 id="fiche-releve" className="titre-section">
          Sa lecture
        </h2>
        <dl>
          {ledger.map((line) => (
            <div key={line.label}>
              <dt>{line.label}</dt>
              <dd className="admin-releve-texte">{line.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="carte pile" aria-labelledby="fiche-jours">
        <h2 id="fiche-jours" className="titre-section">
          Les 45 jours
        </h2>
        <p className="discret">Une ligne par manche de {ROUND_LENGTH} jours.</p>
        <ol className="fiche-manches">
          {manches.map((jours, index) => (
            <li key={index}>
              <span className="fiche-manche-numero" aria-hidden="true">
                {index + 1}
              </span>
              <ol className="fiche-jours" aria-label={`Manche ${index + 1}`}>
                {jours.map((day) => (
                  <li key={day} data-etat={cellState(day)} title={cellLabel(day)} aria-label={cellLabel(day)}>
                    {day}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
        <p className="fiche-legende discret" aria-hidden="true">
          <span>
            <i data-etat="lu" /> lu
          </span>
          <span>
            <i data-etat="avance" /> en avance
          </span>
          <span>
            <i data-etat="manque" /> manqué
          </span>
          <span>
            <i data-etat="aujourdhui" /> aujourd&apos;hui
          </span>
        </p>
      </section>

      <section className="carte admin-releve" aria-labelledby="fiche-app">
        <h2 id="fiche-app" className="titre-section">
          Formations et app
        </h2>
        <dl>
          {FORMATIONS.map((formation) => (
            <div key={formation.n}>
              <dt>Formation {formation.n}</dt>
              <dd className="admin-releve-texte">
                {formations.includes(formation.n) ? (
                  <span className="pastille-etat" data-etat="ajour">
                    Terminée
                  </span>
                ) : (
                  "pas encore"
                )}
              </dd>
            </div>
          ))}
          <div>
            <dt>App installée</dt>
            <dd className="admin-releve-texte">{member.installedAt ? `depuis le ${formatDateShort(dateOf(member.installedAt))}` : "pas encore"}</dd>
          </div>
          <div>
            <dt>Rappels</dt>
            <dd className="admin-releve-texte">{devices > 0 ? `activés sur ${pluriel(devices, "appareil")}` : "non activés"}</dd>
          </div>
        </dl>
        <p className="discret">Ses notes et ses versets favoris restent privés : ils n&apos;apparaissent pas ici.</p>
      </section>

      <section className="carte pile" aria-labelledby="fiche-flyer">
        <h2 id="fiche-flyer" className="titre-section">
          Anniversaire
        </h2>
        <p className="discret">{birthday ? `Anniversaire le ${birthday}.` : "Date de naissance pas encore indiquée dans Réglages."}</p>
        <a className="bouton bouton-secondaire" href={`${base}/anniversaire/${member.id}`}>
          Créer son flyer d&apos;anniversaire
        </a>
      </section>

      <section className="carte pile" aria-labelledby="fiche-pin">
        <h2 id="fiche-pin" className="titre-section">
          Code PIN
        </h2>
        <p className="discret">Si ce membre a oublié son code, donnez-lui un code temporaire. Il pourra le changer dans Réglages.</p>
        <PinReset memberId={member.id} name={member.displayName} />
      </section>

      {!isAdminPseudo(member.pseudo) && (
        <MemberEditor id={member.id} pseudo={member.pseudo} displayName={member.displayName} whatsappName={member.whatsappName} />
      )}
    </main>
  );
}
