"use client";

import { type FormEvent, useState, useTransition } from "react";
import { deleteMember, renameMember, resetMemberPin, setWhatsappName } from "@/app/(app)/admin/actions";
import { reloadIfAppUpdated } from "./appUpdate";
import { searchKey } from "./GroupBoard";
import { CopyIcon, SearchIcon } from "./icons";
import { LeagueBadge } from "./LeagueBadge";
import { type LeagueId, type RoundNews, leagueNameOf } from "@/lib/leagues";
import { RoundNewsDialog } from "./RoundNewsDialog";

const NETWORK_ERROR = "Pas de connexion. Réessayez.";

function useAdminAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  function run<T extends { ok: boolean; error?: string }>(action: () => Promise<T>, onDone: (result: T) => void) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) onDone(result);
        else setError(result.error ?? "Action impossible.");
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError(NETWORK_ERROR);
      }
    });
  }
  return { pending, error, run };
}

/** Remplace le code PIN d'un membre par un code temporaire, affiché une seule fois. */
export function PinReset({ memberId, name }: { memberId: number; name: string }) {
  const { pending, error, run } = useAdminAction();
  const [confirming, setConfirming] = useState(false);
  const [pin, setPin] = useState<string | null>(null);

  if (pin) {
    return (
      <div className="avis" role="status">
        <span>Code temporaire de {name}, affiché une seule fois :</span>
        <strong className="pin-temporaire">{pin}</strong>
        <span className="discret">Envoyez-le à ce membre et demandez-lui de le changer dans Réglages.</span>
      </div>
    );
  }
  return (
    <div className="pile">
      {confirming ? (
        <>
          <button
            type="button"
            className="bouton bouton-danger"
            disabled={pending}
            onClick={() => run(() => resetMemberPin(memberId), (result) => "pin" in result && setPin(result.pin))}
          >
            Confirmer : remplacer le code de {name}
          </button>
          <button type="button" className="lien-bouton" onClick={() => setConfirming(false)}>
            Annuler
          </button>
        </>
      ) : (
        <button type="button" className="bouton bouton-secondaire" onClick={() => setConfirming(true)}>
          Donner un code temporaire
        </button>
      )}
      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** En haut de l'espace organisateur : retrouver un membre qui a oublié son code, sans parcourir la liste. */
export function PinResetCard({ members }: { members: { id: number; displayName: string; whatsappName: string | null }[] }) {
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<number | null>(null);
  const key = searchKey(query);
  const matches = key
    ? members.filter((member) => searchKey(member.displayName).includes(key) || (member.whatsappName !== null && searchKey(member.whatsappName).includes(key))).slice(0, 6)
    : [];
  const member = members.find((item) => item.id === chosen);

  return (
    <section className="carte pile" aria-label="Code PIN oublié">
      <h2 className="titre-section">Code PIN oublié</h2>
      {member ? (
        <>
          <p>
            <strong>{member.displayName}</strong>
            {member.whatsappName && <span className="discret"> · {member.whatsappName}</span>}
          </p>
          <PinReset key={member.id} memberId={member.id} name={member.displayName} />
          <button
            type="button"
            className="lien-bouton"
            onClick={() => {
              setChosen(null);
              setQuery("");
            }}
          >
            Chercher un autre membre
          </button>
        </>
      ) : (
        <>
          <label className="recherche-zone">
            <SearchIcon />
            <input
              type="search"
              className="recherche"
              name="recherche-pin"
              placeholder="Pseudo ou nom WhatsApp…"
              aria-label="Rechercher le membre qui a oublié son code"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {key && matches.length === 0 && <p className="discret">Aucun membre ne correspond.</p>}
          {matches.length > 0 && (
            <ul className="choix-membres">
              {matches.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => setChosen(item.id)}>
                    <strong>{item.displayName}</strong>
                    {item.whatsappName && <span className="discret"> · {item.whatsappName}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/** Le bilan du jour, à copier dans le groupe de coordination. Les noms ne sont ajoutés qu'à la demande. */
export function ReportCard({ text, namesLine }: { text: string; namesLine: string | null }) {
  const [withNames, setWithNames] = useState(false);
  const [copied, setCopied] = useState(false);
  const full = withNames && namesLine ? `${text}\n\n${namesLine}` : text;

  async function copy() {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="carte pile" aria-label="Bilan du jour">
      <h2 className="titre-section">Bilan du jour</h2>
      <pre className="bilan">{full}</pre>
      {namesLine && (
        <label className="case-a-cocher">
          <input type="checkbox" checked={withNames} onChange={(event) => setWithNames(event.target.checked)} />
          Ajouter les noms des membres sans nouvelles
        </label>
      )}
      <button type="button" className="bouton" onClick={copy}>
        <CopyIcon />
        <span aria-live="polite">{copied ? "Bilan copié" : "Copier le bilan"}</span>
      </button>
      <a className="bouton bouton-secondaire" href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener noreferrer">
        Envoyer sur WhatsApp
      </a>
      <p className="discret">Les noms viennent des fiches : notez le nom WhatsApp de chacun pour qu&apos;on le reconnaisse.</p>
    </section>
  );
}

/** Nom WhatsApp, correction du pseudo et suppression, sur la fiche d'un membre. */
export function MemberEditor({ id, pseudo, displayName, whatsappName }: { id: number; pseudo: string; displayName: string; whatsappName: string | null }) {
  const names = useAdminAction();
  const rename = useAdminAction();
  const removal = useAdminAction();
  const [name, setName] = useState(whatsappName ?? "");
  const [savedName, setSavedName] = useState(false);
  const [newPseudo, setNewPseudo] = useState(displayName);
  const [renamed, setRenamed] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState("");

  const saveName = (event: FormEvent) => {
    event.preventDefault();
    setSavedName(false);
    names.run(() => setWhatsappName(id, name), () => setSavedName(true));
  };
  const saveRename = (event: FormEvent) => {
    event.preventDefault();
    rename.run(() => renameMember(id, newPseudo), () => setRenamed(newPseudo.trim()));
  };
  const remove = (event: FormEvent) => {
    event.preventDefault();
    removal.run(() => deleteMember(id, confirmation), () => window.location.assign("/admin"));
  };

  return (
    <>
      <form className="carte pile" onSubmit={saveName}>
        <h2 className="titre-section">Nom sur WhatsApp</h2>
        <p className="discret">Visible seulement dans l&apos;espace organisateur. Il sert à reconnaître ce membre dans le bilan du jour.</p>
        <label className="champ">
          Nom affiché dans le groupe
          <input name="nom-whatsapp" autoComplete="off" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} placeholder="Par exemple : Marie Ngo…" />
        </label>
        <button type="submit" className="bouton bouton-secondaire" disabled={names.pending}>
          Enregistrer le nom
        </button>
        {savedName && <p className="discret" role="status">Nom enregistré.</p>}
        {names.error && (
          <p className="alerte" role="alert">
            {names.error}
          </p>
        )}
      </form>

      <form className="carte pile" onSubmit={saveRename}>
        <h2 className="titre-section">Corriger le pseudo</h2>
        <p className="discret">
          Le membre reste connecté, mais devra utiliser le nouveau pseudo pour se reconnecter. Prévenez-le. Pseudo actuel : <strong>{pseudo}</strong>
        </p>
        <label className="champ">
          Nouveau pseudo
          <input name="pseudo" autoComplete="off" spellCheck={false} value={newPseudo} maxLength={30} onChange={(event) => setNewPseudo(event.target.value)} />
        </label>
        <button type="submit" className="bouton bouton-secondaire" disabled={rename.pending || newPseudo.trim() === displayName}>
          Renommer
        </button>
        {renamed && (
          <p className="avis" role="status">
            Pseudo changé en « {renamed} ». Prévenez ce membre.
          </p>
        )}
        {rename.error && (
          <p className="alerte" role="alert">
            {rename.error}
          </p>
        )}
      </form>

      <form className="carte pile zone-danger" onSubmit={remove}>
        <h2 className="titre-section">Supprimer ce compte</h2>
        <p className="discret">Pour un doublon ou un compte d&apos;essai. Toute sa progression est effacée, sans retour possible.</p>
        <label className="champ">
          Retapez le pseudo « {pseudo} » pour confirmer
          <input name="confirmation" value={confirmation} autoComplete="off" spellCheck={false} onChange={(event) => setConfirmation(event.target.value)} />
        </label>
        <button type="submit" className="bouton bouton-danger" disabled={removal.pending || confirmation.trim().toLowerCase() !== pseudo}>
          Supprimer définitivement
        </button>
        {removal.error && (
          <p className="alerte" role="alert">
            {removal.error}
          </p>
        )}
      </form>
    </>
  );
}

/** Au début d'une manche : les promus, les descendus, et un message de félicitations prêt à envoyer dans le groupe. */
export function RoundResultsCard({
  round,
  promoted,
  relegated,
  message,
}: {
  round: number;
  promoted: { league: LeagueId; names: string[] }[];
  relegated: string[];
  message: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="carte pile" aria-label={`Résultats de la manche ${round - 1}`}>
      <h2 className="titre-section">Résultats de la manche {round - 1}</h2>
      {promoted.length === 0 ? (
        <p className="discret">Personne n&apos;est monté.</p>
      ) : (
        <ul className="promus">
          {promoted.map((group) => (
            <li key={group.league}>
              <LeagueBadge league={group.league} size={30} />
              <div>
                <strong>
                  {group.names.length} {group.names.length > 1 ? "montent" : "monte"} en {leagueNameOf(group.league)}
                </strong>
                <p>{group.names.join(", ")}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {relegated.length > 0 && (
        <p className="discret">
          {relegated.length > 1 ? `${relegated.length} redescendent` : "1 redescend"} : {relegated.join(", ")}. Un mot personnel peut les aider à remonter.
        </p>
      )}
      <pre className="bilan">{message}</pre>
      <button type="button" className="bouton" onClick={copy}>
        <CopyIcon />
        <span aria-live="polite">{copied ? "Félicitations copiées" : "Copier les félicitations"}</span>
      </button>
      <a className="bouton bouton-secondaire" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
        Envoyer sur WhatsApp
      </a>
    </section>
  );
}

/** Rejoue la fenêtre de promotion telle qu'un membre promu la voit, sans rien enregistrer. */
export function RoundNewsPreview({ round }: { round: number }) {
  const [shown, setShown] = useState(false);
  const news: RoundNews = {
    result: "up",
    title: "Promotion : ligue Argent !",
    body: `Bravo ! Avec 8 points sur la manche ${round - 1}, vous montez en Argent. La manche ${round} commence : tout le monde repart à 0.`,
  };
  return (
    <section className="carte pile" aria-label="Fenêtre de promotion">
      <h2 className="titre-section">Fenêtre de promotion</h2>
      <p className="discret">
        Ce que voit un membre qui monte, une fois au début de la manche. Si le téléphone a « réduire les animations » activé, le bouclier s&apos;affiche
        sans s&apos;animer.
      </p>
      <button type="button" className="bouton bouton-secondaire" onClick={() => setShown(true)}>
        Voir la fenêtre
      </button>
      {shown && (
        <RoundNewsDialog
          memberId={0}
          round={round}
          league="argent"
          previousLeague="bronze"
          news={news}
          share={{ data: { name: "Exemple", daysRead: 10, totalDays: 45, percent: 22, streak: 10, day: 10, league: "argent", leagueName: "Argent" }, text: "Je monte en ligue Argent !" }}
          preview={{ onClose: () => setShown(false) }}
        />
      )}
    </section>
  );
}

/** Créer un flyer pour n'importe quel membre, qu'il ait indiqué sa date de naissance ou non. */
export function FlyerMemberPicker({ members }: { members: { id: number; displayName: string; whatsappName: string | null }[] }) {
  const [query, setQuery] = useState("");
  const key = searchKey(query);
  const matches = key
    ? members.filter((member) => searchKey(member.displayName).includes(key) || (member.whatsappName !== null && searchKey(member.whatsappName).includes(key))).slice(0, 6)
    : [];
  return (
    <div className="pile">
      <h3 className="admin-etiquette">Créer un flyer pour un autre membre</h3>
      <label className="recherche-zone">
        <SearchIcon />
        <input
          type="search"
          className="recherche"
          name="recherche-flyer"
          placeholder="Pseudo ou nom WhatsApp…"
          aria-label="Chercher un membre pour lui créer un flyer"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {key && matches.length === 0 && <p className="discret">Aucun membre ne correspond.</p>}
      {matches.length > 0 && (
        <ul className="choix-membres">
          {matches.map((item) => (
            <li key={item.id}>
              <a href={`/admin/anniversaire/${item.id}`}>
                <strong>{item.displayName}</strong>
                {item.whatsappName && <span className="discret"> · {item.whatsappName}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
