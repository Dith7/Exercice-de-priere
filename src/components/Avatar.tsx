/** Pastille ronde avec l'initiale du pseudo, cerclée aux couleurs de la ligue si on la donne. */
export function Avatar({ name, league }: { name: string; league?: string }) {
  return (
    <span className="avatar" data-ligue={league} aria-hidden="true">
      {Array.from(name)[0]?.toUpperCase()}
    </span>
  );
}
