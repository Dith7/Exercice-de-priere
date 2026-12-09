import type { QuestionResult } from "@/lib/survey";

function Barres({ items, total }: { items: { label: string; count: number }[]; total: number }) {
  return (
    <ul className="resultats">
      {items.map((item) => {
        const part = total ? Math.round((item.count / total) * 100) : 0;
        return (
          <li key={item.label} data-vide={item.count === 0}>
            <span className="resultats-nom">{item.label}</span>
            <span className="resultats-chiffre">
              <strong>{item.count}</strong> {total > 0 && <span>{part} %</span>}
            </span>
            <div className="barre" aria-hidden="true">
              <span style={{ width: `${part}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const etoiles = (counts: number[]) => counts.map((count, i) => ({ label: `${"★".repeat(i + 1)}`, count })).reverse();

function Resultat({ result, total }: { result: QuestionResult; total: number }) {
  switch (result.kind) {
    case "choice":
    case "multi":
      return (
        <>
          <Barres items={result.counts} total={total} />
          {result.kind === "multi" && <p className="discret">Plusieurs choix possibles : le total peut dépasser le nombre de réponses.</p>}
        </>
      );
    case "rating":
      return (
        <>
          <p className="sondage-moyenne">{result.average === null ? "–" : `${result.average.toLocaleString("fr-FR")} / 5`}</p>
          <Barres items={etoiles(result.counts)} total={result.answered} />
        </>
      );
    case "nps":
      return (
        <>
          <p className="sondage-moyenne">{result.average === null ? "–" : `${result.average.toLocaleString("fr-FR")} / 10`}</p>
          <Barres
            items={[
              { label: "9 ou 10 (ambassadeurs)", count: result.promoters },
              { label: "7 ou 8", count: result.passives },
              { label: "0 à 6", count: result.detractors },
            ]}
            total={result.answered}
          />
          {result.score !== null && <p className="discret">Score de recommandation : {result.score > 0 ? `+${result.score}` : result.score} (ambassadeurs moins les notes de 0 à 6, en %).</p>}
        </>
      );
    case "usage":
      return (
        <>
          <p className="discret">
            Utilisé par {result.used} sur {result.answered}
            {result.average !== null && ` · note moyenne ${result.average.toLocaleString("fr-FR")} / 5`}
          </p>
          {result.used > 0 && <Barres items={etoiles(result.counts)} total={result.used} />}
        </>
      );
    case "text":
      return result.texts.length === 0 ? (
        <p className="discret">Aucune réponse écrite.</p>
      ) : (
        <ul className="sondage-textes">
          {result.texts.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ul>
      );
  }
}

/** Les résultats d'un sondage, pour l'organisateur : seulement des totaux et des textes, sans aucun nom. */
export function SurveyResults({ title, open, participants, results }: { title: string; open: boolean; participants: number; results: QuestionResult[] }) {
  return (
    <section className="pile" aria-label={title}>
      <div className="carte pile">
        <h2 className="titre-section">{title}</h2>
        <p className="discret">
          {participants === 0 ? "Aucune réponse pour l'instant." : `${participants} réponse${participants > 1 ? "s" : ""}.`} {open ? "Sondage ouvert." : "Sondage fermé."}
        </p>
        <p className="discret">Les réponses sont anonymes : elles ne sont liées à aucun membre, et les textes sont rangés par ordre alphabétique.</p>
      </div>
      {participants > 0 &&
        results.map((result, index) => (
          <div className="carte pile" key={result.id}>
            <h3 className="sondage-question">
              <span className="sondage-numero">{index + 1}</span>
              {result.label}
            </h3>
            <Resultat result={result} total={participants} />
          </div>
        ))}
    </section>
  );
}
