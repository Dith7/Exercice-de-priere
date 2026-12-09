"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { LogoutButton } from "./AccountForms";
import { Avatar } from "./Avatar";
import { TOUR_REPLAY_EVENT } from "./GuidedTour";
import { BookIcon, ChatIcon, ChevronIcon, CloseIcon, CompassIcon, ExternalIcon, FlameIcon, GroupIcon, MenuIcon, PhoneIcon, SettingsIcon, StarIcon } from "./icons";
import { useT } from "./LocaleProvider";

export type MenuLiens = { bible?: string; groupe?: string; support?: string };

type RowProps = { icon: ReactNode; title: string; hint?: string; external?: boolean } & ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

/** Une ligne du menu : un lien (page de l'app ou lien externe) ou une action. */
function Row({ icon, title, hint, href, external, onClick }: RowProps) {
  const contenu = (
    <>
      <span className="pastille-icone">{icon}</span>
      <span className="ressource-texte">
        <strong>{title}</strong>
        {hint && <span>{hint}</span>}
      </span>
      {external ? <ExternalIcon /> : <ChevronIcon />}
    </>
  );
  return (
    <li>
      {href ? (
        <a className="ressource menu-ligne" href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {contenu}
        </a>
      ) : (
        <button type="button" className="ressource menu-ligne" onClick={onClick}>
          {contenu}
        </button>
      )}
    </li>
  );
}

/**
 * Le menu du compte, comme dans une app mobile : un bouton bien visible en haut à droite (initiale + trois traits),
 * qui ouvre une feuille montant du bas de l'écran, avec tout ce qui n'est pas dans la barre d'onglets.
 */
export function AccountMenu({ name, lus, total, admin, installed, liens }: { name: string; lus: number; total: number; admin: boolean; installed: boolean; liens: MenuLiens }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (ouvert) dialog.current?.showModal();
  }, [ouvert]);

  function fermer() {
    dialog.current?.close();
  }

  function revoirVisite() {
    fermer();
    window.dispatchEvent(new Event(TOUR_REPLAY_EVENT));
  }

  return (
    <>
      <button
        ref={bouton}
        type="button"
        className="entete-menu"
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        aria-label={t(`Menu de ${name}`, `${name}'s menu`)}
        onClick={() => setOuvert(true)}
      >
        <Avatar name={name} />
        <MenuIcon />
      </button>
      {ouvert && (
        <dialog
          ref={dialog}
          className="feuille menu-feuille"
          aria-labelledby="menu-titre"
          onClose={() => {
            setOuvert(false);
            bouton.current?.focus();
          }}
          onClick={(event) => event.target === dialog.current && fermer()}
        >
          <div className="feuille-corps menu-corps">
            <span className="menu-poignee" aria-hidden="true" />
            <div className="menu-tete">
              <Avatar name={name} />
              <div>
                <p id="menu-titre" className="menu-nom">
                  {name}
                </p>
                <p className="discret">{t(`${lus} jours lus sur ${total}`, `${lus} of ${total} days read`)}</p>
              </div>
              <button type="button" className="feuille-fermer menu-fermer" aria-label={t("Fermer le menu", "Close the menu")} onClick={fermer}>
                <CloseIcon />
              </button>
            </div>

            <p className="menu-rubrique">{t("Mon parcours", "My journey")}</p>
            <ul className="ressources menu-liste">
              <Row href="/versets" icon={<StarIcon />} title={t("Mes versets", "My verses")} hint={t("Favoris, surlignages et notes", "Favourites, highlights and notes")} />
              <Row href="/formations" icon={<FlameIcon size={22} />} title={t("Formations", "Trainings")} hint={t("Trois formations pour tenir les 45 jours", "Three trainings to keep going for 45 days")} />
            </ul>

            <p className="menu-rubrique">{t("L'application", "The app")}</p>
            <ul className="ressources menu-liste">
              <Row href="/reglages" icon={<SettingsIcon />} title={t("Réglages", "Settings")} hint={t("Rappels, langue, anniversaire, code PIN", "Reminders, language, birthday, PIN code")} />
              {!installed && <Row href="/installer" icon={<PhoneIcon />} title={t("Installer l'app", "Install the app")} hint={t("Sur l'écran d'accueil du téléphone", "On your phone's home screen")} />}
              <Row onClick={revoirVisite} icon={<CompassIcon />} title={t("Revoir la visite guidée", "Replay the guided tour")} hint={t("Les onglets expliqués en 5 étapes", "The tabs explained in 5 steps")} />
            </ul>

            {(liens.bible || liens.groupe || liens.support) && (
              <>
                <p className="menu-rubrique">{t("Ressources", "Resources")}</p>
                <ul className="ressources menu-liste">
                  {liens.bible && <Row href={liens.bible} external icon={<BookIcon />} title={t("Bible électronique Bethel", "Bethel Bible app")} hint={t("À télécharger sur le Play Store", "Download from the Play Store")} />}
                  {liens.groupe && <Row href={liens.groupe} external icon={<ChatIcon />} title={t("Groupe WhatsApp", "WhatsApp group")} hint={t("Rejoindre les autres lecteurs", "Join the other readers")} />}
                  {liens.support && <Row href={liens.support} external icon={<ChatIcon />} title={t("Support", "Support")} hint={t("Un problème technique ? Écrivez-nous", "A technical problem? Message us")} />}
                </ul>
              </>
            )}

            {admin && (
              <ul className="ressources menu-liste">
                <Row href="/admin" icon={<GroupIcon />} title={t("Espace organisateur", "Organiser space")} hint={t("Bilan, membres, ligues, avis", "Summary, members, leagues, feedback")} />
              </ul>
            )}

            <div className="menu-sortie">
              <LogoutButton />
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
