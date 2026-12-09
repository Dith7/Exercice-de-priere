import type { CSSProperties } from "react";

export type ParticipationPoint = { day: number; dateLabel: string; count: number };

/**
 * Une barre par jour du programme : combien de membres ont coché au moins un jour ce jour-là.
 * L'échelle va jusqu'au nombre d'inscrits, pour lire tout de suite la part du groupe qui suit.
 */
export function ParticipationChart({ points, memberCount }: { points: ParticipationPoint[]; memberCount: number }) {
  if (points.length === 0) return null;
  const top = Math.max(memberCount, ...points.map((point) => point.count), 1);
  const average = Math.round(points.reduce((sum, point) => sum + point.count, 0) / points.length);
  const lowest = points.reduce((low, point) => (point.count < low.count ? point : low), points[0]);
  const labelled = new Set([points[0].day, points[points.length - 1].day, ...points.filter((point) => point.day % 7 === 1).map((point) => point.day)]);

  return (
    <section className="carte pile participation" aria-label="Participation chaque jour">
      <h2 className="titre-section">Participation</h2>
      <p className="discret">
        Membres actifs chaque jour, sur {memberCount} inscrits. En moyenne {average} par jour
        {points.length > 1 ? `, au plus bas ${lowest.count} (${lowest.dateLabel})` : "."}
      </p>
      <div className="graphe" aria-hidden="true" style={{ "--colonnes": points.length } as CSSProperties}>
        <span className="graphe-max">{top}</span>
        {points.map((point) => (
          <div key={point.day} className="graphe-col" tabIndex={-1}>
            <span className="graphe-barre" style={{ height: `${(point.count / top) * 100}%` }} />
            <span className="graphe-bulle">
              J{point.day} · {point.dateLabel} : {point.count} membre{point.count > 1 ? "s" : ""}
            </span>
          </div>
        ))}
      </div>
      <div className="graphe-axe" aria-hidden="true" style={{ "--colonnes": points.length } as CSSProperties}>
        {points.map((point) => (
          <span key={point.day}>{labelled.has(point.day) ? `J${point.day}` : ""}</span>
        ))}
      </div>
      <table className="visuellement-masque">
        <caption>Membres actifs par jour</caption>
        <thead>
          <tr>
            <th scope="col">Jour</th>
            <th scope="col">Membres actifs</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.day}>
              <td>
                J{point.day}, {point.dateLabel}
              </td>
              <td>{point.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
