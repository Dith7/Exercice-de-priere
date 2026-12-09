/** Un écran vide qui invite à agir : un petit dessin, une phrase, un bouton. */
export function EmptyState({ title, text, action }: { title: string; text: string; action?: { label: string; href: string } }) {
  return (
    <section className="etat-vide">
      <svg viewBox="0 0 120 96" width="120" height="96" aria-hidden="true">
        <ellipse cx="60" cy="86" rx="44" ry="6" className="etat-vide-ombre" />
        <path d="M14 66 C34 54 50 56 60 68 C70 56 86 54 106 66 L106 76 C86 64 70 66 60 78 C50 66 34 64 14 76 Z" className="etat-vide-livre" />
        <path d="M60 68 V78" className="etat-vide-trait" />
        <path d="M61 20 C63 28 68 32 67 40 C66 48 62 52 60 52 C55 52 51 47 52 41 C53 35 57 33 58 28 C59 25 60 23 61 20 Z" className="etat-vide-flamme" />
      </svg>
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <a className="bouton" href={action.href}>
          {action.label}
        </a>
      )}
    </section>
  );
}
