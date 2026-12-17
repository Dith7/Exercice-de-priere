"use client";

import { type FormEvent, useState, useTransition } from "react";
import { markMeetingPresence, setFlyerShared, setMeetingStatus, updateMeetingSettings } from "@/app/(app)/admin/actions";
import { DEFAULT_MEETING, FLYER_ALT, FLYER_HEIGHT, FLYER_WIDTH, flyerUrl, HELP_OPTIONS, NO_TEAM, type MeetingSettings, type MeetingStatus, type RegistrationStatus, TEAMS, teamLabel } from "@/lib/rencontre";
import { CheckIcon, CopyIcon, SearchIcon, ShareIcon } from "./icons";
import { type ShareRequest, ShareSheet } from "./ShareSheet";

export type AdminRegistration = {
  memberId: number;
  pseudo: string;
  status: RegistrationStatus;
  fullName: string | null;
  phone: string | null;
  team: string | null;
  highlight: string | null;
  testimony: boolean | null;
  testimonyText: string | null;
  prayer: string | null;
  help: string[];
  present: boolean;
  dateLabel: string;
};

const STATUS_LABEL: Record<MeetingStatus, { label: string; text: string }> = {
  attente: { label: "Pas encore lancées", text: "Les lecteurs ne voient rien pour l'instant : ni fenêtre, ni carte sur l'accueil." },
  ouvert: { label: "Inscriptions ouvertes", text: "La fenêtre d'invitation s'affiche à chaque ouverture de l'appli pour ceux qui n'ont pas encore répondu." },
  ferme: { label: "Inscriptions arrêtées", text: "La fenêtre a disparu. Les inscrits gardent leur carte d'invitation ; les autres voient « Les inscriptions sont closes »." },
};

const norm = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (action: () => Promise<{ ok: boolean; error?: string }>, onOk?: () => void) => {
    setError(null);
    start(async () => {
      try {
        const result = await action();
        if (result.ok) onOk?.();
        else setError(result.error ?? "Échec.");
      } catch {
        setError("Pas de connexion. Réessayez.");
      }
    });
  };
  return { pending, error, run };
}

/** Lancer, arrêter ou rouvrir les inscriptions, avec une confirmation. */
function StatusCard({ status, counts }: { status: MeetingStatus; counts: { inscrits: number; absents: number } }) {
  const [confirm, setConfirm] = useState<MeetingStatus | null>(null);
  const action = useAction();
  const next: { to: MeetingStatus; label: string; question: string; danger?: boolean } =
    status === "ouvert"
      ? { to: "ferme", label: "Arrêter les inscriptions", question: "Arrêter les inscriptions ? La fenêtre d'invitation disparaîtra pour tout le monde.", danger: true }
      : status === "ferme"
        ? { to: "ouvert", label: "Rouvrir les inscriptions", question: "Rouvrir les inscriptions ? La fenêtre reviendra pour ceux qui n'ont pas encore répondu." }
        : { to: "ouvert", label: "Lancer les inscriptions", question: "Lancer les inscriptions ? Tous les lecteurs verront la fenêtre d'invitation à leur prochaine ouverture de l'appli." };
  return (
    <section className="carte pile rencontre-admin-etat" data-etat={status} aria-labelledby="rencontre-etat-titre">
      <p className="rencontre-surtitre">Rencontre de clôture « Viens ! »</p>
      <h2 id="rencontre-etat-titre" className="titre-section">
        <span className="rencontre-pastille" data-etat={status} /> {STATUS_LABEL[status].label}
      </h2>
      <p className="discret">{STATUS_LABEL[status].text}</p>
      {confirm ? (
        <div className="pile rencontre-confirmer">
          <p>{next.question}</p>
          <button type="button" className={`bouton${next.danger ? " bouton-danger" : ""}`} disabled={action.pending} onClick={() => action.run(() => setMeetingStatus(confirm), () => setConfirm(null))}>
            {action.pending ? "Un instant…" : `Oui, ${next.label.charAt(0).toLowerCase()}${next.label.slice(1)}`}
          </button>
          <button type="button" className="bouton-texte" onClick={() => setConfirm(null)}>
            Non, ne rien changer
          </button>
        </div>
      ) : (
        <button type="button" className={`bouton${next.danger ? " bouton-secondaire" : ""}`} onClick={() => setConfirm(next.to)}>
          {next.label}
        </button>
      )}
      {status !== "attente" && (
        <p className="discret">
          {counts.inscrits} inscrit{counts.inscrits > 1 ? "s" : ""} · {counts.absents} ne pourr{counts.absents > 1 ? "ont" : "a"} pas venir
        </p>
      )}
      {action.error && (
        <p className="alerte" role="alert">
          {action.error}
        </p>
      )}
    </section>
  );
}

function Figures({ rows }: { rows: AdminRegistration[] }) {
  const inscrits = rows.filter((row) => row.status === "inscrit");
  const lines: [string, number][] = [
    ["Inscrits", inscrits.length],
    ["Présents (pointés)", inscrits.filter((row) => row.present).length],
    ["Veulent témoigner", inscrits.filter((row) => row.testimony).length],
    ["Sujets de prière", inscrits.filter((row) => row.prayer).length],
    ...TEAMS.map((team) => [team.label, inscrits.filter((row) => row.team === team.id).length] as [string, number]),
    ["Aucune team", inscrits.filter((row) => row.team === NO_TEAM).length],
    ["Team non indiquée", inscrits.filter((row) => !row.team).length],
    ...HELP_OPTIONS.map((option) => [`Participation : ${option.fr.toLowerCase()}`, inscrits.filter((row) => row.help.includes(option.id)).length] as [string, number]),
    ["Ne pourront pas venir", rows.filter((row) => row.status === "absent").length],
    ["Ont annulé", rows.filter((row) => row.status === "annule").length],
  ];
  return (
    <section className="carte admin-releve" aria-labelledby="rencontre-chiffres">
      <h2 id="rencontre-chiffres" className="titre-section">
        Les chiffres
      </h2>
      <dl>
        {lines.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <a className="bouton bouton-secondaire" href="/api/rencontre/export" download>
        Télécharger la liste (Excel / CSV)
      </a>
    </section>
  );
}

type Filter = "tous" | "temoignage" | "priere" | "aide" | "arrives" | "attendus";

function Row({ row }: { row: AdminRegistration }) {
  const [present, setPresent] = useState(row.present);
  const action = useAction();
  function toggle() {
    const next = !present;
    setPresent(next);
    action.run(
      () => markMeetingPresence(row.memberId, next),
      undefined,
    );
  }
  return (
    <li className="rencontre-inscrit" data-present={present}>
      <div className="rencontre-inscrit-haut">
        <div>
          <strong>{row.fullName}</strong>
          <span className="discret">
            {row.pseudo} · {row.phone}
          </span>
        </div>
        <button type="button" className="rencontre-pointer" aria-pressed={present} onClick={toggle} disabled={action.pending}>
          {present && <CheckIcon size={18} />}
          {present ? "Présent" : "Pointer"}
        </button>
      </div>
      <div className="rencontre-inscrit-tags">
        <span className="pastille-etat" data-etat={row.team ? undefined : "retard"}>
          {row.team ? teamLabel(row.team) : "Team non indiquée"}
        </span>
        {row.testimony && <span className="pastille-etat" data-etat="ajour">Témoignage</span>}
        {row.prayer && <span className="pastille-etat">Prière</span>}
        {row.help.map((id) => (
          <span key={id} className="pastille-etat">
            {HELP_OPTIONS.find((option) => option.id === id)?.fr ?? id}
          </span>
        ))}
      </div>
      {(row.highlight || row.testimonyText || row.prayer) && (
        <details className="rencontre-inscrit-details">
          <summary>Voir ses réponses</summary>
          {row.highlight && (
            <p>
              <span className="discret">Moment marquant : </span>
              {row.highlight}
            </p>
          )}
          {row.testimonyText && (
            <p>
              <span className="discret">Témoignage : </span>
              {row.testimonyText}
            </p>
          )}
          {row.prayer && (
            <p>
              <span className="discret">Sujet de prière : </span>
              {row.prayer}
            </p>
          )}
        </details>
      )}
      <span className="discret rencontre-inscrit-date">Inscrit {row.dateLabel}</span>
      {action.error && (
        <p className="alerte" role="alert">
          {action.error}
        </p>
      )}
    </li>
  );
}

function List({ rows }: { rows: AdminRegistration[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("tous");
  const [team, setTeam] = useState<string>("toutes");
  const inscrits = rows.filter((row) => row.status === "inscrit");
  const tests: Record<Filter, (row: AdminRegistration) => boolean> = {
    tous: () => true,
    attendus: (row) => !row.present,
    arrives: (row) => row.present,
    temoignage: (row) => Boolean(row.testimony),
    priere: (row) => Boolean(row.prayer),
    aide: (row) => row.help.length > 0,
  };
  const key = norm(query.trim());
  const inTeam = (row: AdminRegistration) => team === "toutes" || (team === "inconnue" ? !row.team : row.team === team);
  const visible = inscrits
    .filter(inTeam)
    .filter(tests[filter])
    .filter((row) => !key || norm(`${row.fullName} ${row.pseudo} ${row.phone}`).includes(key))
    .sort((a, b) => (a.fullName ?? "").localeCompare(b.fullName ?? "", "fr"));
  const filters: { id: Filter; label: string }[] = [
    { id: "tous", label: "Tous" },
    { id: "attendus", label: "Pas encore arrivés" },
    { id: "arrives", label: "Présents" },
    { id: "temoignage", label: "Témoignages" },
    { id: "priere", label: "Sujets de prière" },
    { id: "aide", label: "Participants à l'organisation" },
  ];
  return (
    <>
      <h2 className="titre-section">Les inscrits</h2>
      <p className="discret">Le jour J, cherchez la personne à son arrivée et touchez « Pointer ».</p>
      <label className="recherche-zone">
        <SearchIcon />
        <input type="search" className="recherche" placeholder="Nom, pseudo ou téléphone…" aria-label="Rechercher un inscrit" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="filtres" role="group" aria-label="Filtrer les inscrits">
        {filters.map((item) => (
          <button key={item.id} type="button" className="filtre" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
            {item.label} ({inscrits.filter(inTeam).filter(tests[item.id]).length})
          </button>
        ))}
      </div>
      <label className="champ">
        <span>Team</span>
        <select value={team} onChange={(event) => setTeam(event.target.value)}>
          <option value="toutes">Toutes les teams ({inscrits.length})</option>
          {TEAMS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} ({inscrits.filter((row) => row.team === item.id).length})
            </option>
          ))}
          <option value={NO_TEAM}>Aucune team ({inscrits.filter((row) => row.team === NO_TEAM).length})</option>
          <option value="inconnue">Team non indiquée ({inscrits.filter((row) => !row.team).length})</option>
        </select>
      </label>
      <section className="carte bloc" aria-live="polite">
        {visible.length === 0 ? (
          <p className="discret liste-vide">{inscrits.length === 0 ? "Personne ne s'est encore inscrit." : "Aucun inscrit ne correspond."}</p>
        ) : (
          <ul className="rencontre-inscrits">
            {visible.map((row) => (
              <Row key={row.memberId} row={row} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function SettingsForm({ settings }: { settings: MeetingSettings }) {
  const [values, setValues] = useState({
    date: settings.date,
    time: settings.time,
    place: settings.place,
    placeDetails: settings.placeDetails ?? "",
    invitationFr: settings.invitationFr,
    invitationEn: settings.invitationEn,
  });
  const [saved, setSaved] = useState(false);
  const action = useAction();
  const set = (key: keyof typeof values, value: string) => {
    setSaved(false);
    setValues((current) => ({ ...current, [key]: value }));
  };
  function submit(event: FormEvent) {
    event.preventDefault();
    action.run(() => updateMeetingSettings(values), () => setSaved(true));
  }
  return (
    <details className="carte rencontre-reglages">
      <summary className="titre-section">Date, lieu et texte de l&apos;invitation</summary>
      <form className="pile" onSubmit={submit}>
        <div className="rencontre-deux">
          <label className="champ">
            <span>Date</span>
            <input type="date" value={values.date} onChange={(event) => set("date", event.target.value)} required />
          </label>
          <label className="champ">
            <span>Heure</span>
            <input value={values.time} maxLength={20} placeholder="15h30" onChange={(event) => set("time", event.target.value)} required />
          </label>
        </div>
        <label className="champ">
          <span>Lieu</span>
          <input value={values.place} maxLength={120} onChange={(event) => set("place", event.target.value)} required />
        </label>
        <label className="champ">
          <span>Repères pour trouver le lieu (facultatif)</span>
          <input value={values.placeDetails} maxLength={300} placeholder="Ex. : entrée par le portail principal" onChange={(event) => set("placeDetails", event.target.value)} />
        </label>
        <label className="champ">
          <span>Texte de l&apos;invitation (français)</span>
          <textarea rows={4} maxLength={600} value={values.invitationFr} onChange={(event) => set("invitationFr", event.target.value)} />
        </label>
        <label className="champ">
          <span>Texte de l&apos;invitation (anglais)</span>
          <textarea rows={4} maxLength={600} value={values.invitationEn} onChange={(event) => set("invitationEn", event.target.value)} />
        </label>
        <button type="submit" className="bouton" disabled={action.pending}>
          {action.pending ? "Enregistrement…" : saved ? "Enregistré ✓" : "Enregistrer"}
        </button>
        {action.error && (
          <p className="alerte" role="alert">
            {action.error}
          </p>
        )}
      </form>
    </details>
  );
}

/** Montrer le flyer aux lecteurs, ou le leur cacher. */
function FlyerVisibility({ shared }: { shared: boolean }) {
  const action = useAction();
  return (
    <div className="pile">
      <p className="discret" aria-live="polite">
        {shared
          ? "Les lecteurs voient le flyer sur la page de la rencontre et peuvent le partager."
          : "Les lecteurs ne voient pas le flyer : vous seul y avez accès."}
      </p>
      <button type="button" className={`bouton${shared ? " bouton-secondaire" : ""}`} disabled={action.pending} onClick={() => action.run(() => setFlyerShared(!shared))}>
        {action.pending ? "Enregistrement…" : shared ? "Ne plus montrer le flyer aux lecteurs" : "Montrer le flyer aux lecteurs"}
      </button>
      {action.error && (
        <p className="alerte" role="alert">
          {action.error}
        </p>
      )}
    </div>
  );
}

/** Le flyer est une œuvre imprimée, figée : il faut le refaire si les informations changent. */
function flyerOutdated(settings: MeetingSettings): boolean {
  return settings.date !== DEFAULT_MEETING.date || settings.time !== DEFAULT_MEETING.time || settings.place !== DEFAULT_MEETING.place;
}

function Communication({ settings, messages }: { settings: MeetingSettings; messages: { id: string; title: string; text: string }[] }) {
  const [request, setRequest] = useState<ShareRequest | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 2500);
    } catch {
      setCopied(null);
    }
  }
  const flyer = (locale: "fr" | "en") =>
    setRequest({
      label: locale === "fr" ? "Flyer de la rencontre" : "Flyer (anglais)",
      fileName: `flyer-viens-${locale}.jpg`,
      text: messages[0]?.text ?? "",
      width: FLYER_WIDTH,
      height: FLYER_HEIGHT,
      draw: async () => (await fetch(flyerUrl(`flyer-viens-${locale}.jpg`))).blob(),
    });
  return (
    <>
      <section className="carte pile" aria-labelledby="rencontre-flyer">
        <h2 id="rencontre-flyer" className="titre-section">
          Le flyer
        </h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="rencontre-flyer" src={flyerUrl("flyer-viens-fr.jpg")} alt={FLYER_ALT.fr} width={FLYER_WIDTH} height={FLYER_HEIGHT} loading="lazy" />
        <p className="discret">Format 16 × 20 cm. L&apos;image se partage sur WhatsApp ; le PDF est prêt pour l&apos;imprimeur.</p>
        <FlyerVisibility shared={settings.flyerShared} />
        {flyerOutdated(settings) && (
          <p className="alerte">La date, l&apos;heure ou le lieu ont changé depuis la création du flyer : demandez une nouvelle version avant de le diffuser.</p>
        )}
        <button type="button" className="bouton" onClick={() => flyer("fr")}>
          <ShareIcon />
          Flyer en français
        </button>
        <button type="button" className="bouton bouton-secondaire" onClick={() => flyer("en")}>
          <ShareIcon />
          Flyer en anglais
        </button>
        <div className="rencontre-deux">
          <a className="bouton-texte" href={flyerUrl("flyer-viens-fr.pdf")} download>
            PDF à imprimer (français)
          </a>
          <a className="bouton-texte" href={flyerUrl("flyer-viens-en.pdf")} download>
            PDF à imprimer (anglais)
          </a>
        </div>
      </section>
      <h2 className="titre-section">Les messages à copier</h2>
      {messages.map((message) => (
        <section key={message.id} className="carte pile" aria-label={message.title}>
          <h3 className="carte-titre">{message.title}</h3>
          <pre className="bilan">{message.text}</pre>
          <button type="button" className="bouton" onClick={() => copy(message.id, message.text)}>
            <CopyIcon />
            <span aria-live="polite">{copied === message.id ? "Message copié" : "Copier le message"}</span>
          </button>
          <a className="bouton bouton-secondaire" href={`https://wa.me/?text=${encodeURIComponent(message.text)}`} target="_blank" rel="noopener noreferrer">
            Envoyer sur WhatsApp
          </a>
        </section>
      ))}
      <ShareSheet request={request} onClose={() => setRequest(null)} />
    </>
  );
}

export function AdminMeeting({ settings, rows, messages }: { settings: MeetingSettings; rows: AdminRegistration[]; messages: { id: string; title: string; text: string }[] }) {
  const counts = { inscrits: rows.filter((row) => row.status === "inscrit").length, absents: rows.filter((row) => row.status === "absent").length };
  return (
    <>
      <StatusCard status={settings.status} counts={counts} />
      <SettingsForm settings={settings} />
      {settings.status !== "attente" && (
        <>
          <Figures rows={rows} />
          <List rows={rows} />
        </>
      )}
      <Communication settings={settings} messages={messages} />
    </>
  );
}
