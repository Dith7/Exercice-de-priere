import type { ReactNode } from "react";
import type { Block, FormationSection } from "@/lib/formations";

/** Le texte des formations ne porte que <i>, <b> et <br> : pas besoin d'injecter du HTML. */
function rich(html: string): ReactNode {
  return html.split(/(<br>|<i>.*?<\/i>|<b>.*?<\/b>)/).map((part, index) => {
    if (part === "<br>") return <br key={index} />;
    if (part.startsWith("<i>")) return <i key={index}>{part.slice(3, -4)}</i>;
    if (part.startsWith("<b>")) return <b key={index}>{part.slice(3, -4)}</b>;
    return part;
  });
}

function BlockView({ block }: { block: Block }) {
  switch (block.k) {
    case "p":
      return <p className={block.doux ? "formation-doux" : undefined}>{rich(block.html)}</p>;
    case "h3":
      return <h3>{rich(block.html)}</h3>;
    case "verset":
      return (
        <blockquote className="formation-verset">
          «&nbsp;{block.q}&nbsp;»
          <cite>{block.cite}</cite>
        </blockquote>
      );
    case "carte":
      return (
        <div className="formation-point" data-or={block.or}>
          {block.rond ? (
            <span className="formation-rond">{block.rond}</span>
          ) : (
            // Dessins fixes, écrits dans ce dépôt : ils ne viennent jamais d'un utilisateur.
            block.svg && <svg viewBox="0 0 84 84" aria-hidden="true" dangerouslySetInnerHTML={{ __html: block.svg }} />
          )}
          <div>
            <strong>{block.titre}</strong>
            <p>{rich(block.html)}</p>
          </div>
        </div>
      );
    case "liste":
      return (
        <ul className="formation-liste">
          {block.items.map((item, index) => (
            <li key={index}>{rich(item)}</li>
          ))}
        </ul>
      );
    case "retenir":
      return (
        <div className="formation-retenir">
          <p className="formation-eti">À retenir</p>
          <p>{rich(block.html)}</p>
        </div>
      );
    case "questions":
      return (
        <ol className="formation-questions">
          {block.items.map((item, index) => (
            <li key={index}>{rich(item)}</li>
          ))}
        </ol>
      );
    case "question":
      return (
        <div className="formation-partage">
          <p className="formation-eti">{block.eti}</p>
          {block.html && <p>{rich(block.html)}</p>}
        </div>
      );
    case "plan":
      return (
        <ul className="formation-plan">
          {block.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
    case "priere":
      return (
        <div className="formation-priere">
          <p className="formation-eti">{block.eti ?? "Prions"}</p>
          {block.paras.map((para, index) => (
            <p key={index}>{rich(para)}</p>
          ))}
        </div>
      );
    case "signature":
      return <p className="formation-signature">{rich(block.html)}</p>;
    case "nuit":
      return (
        <div className="formation-nuit">
          {block.eti && <p className="formation-eti">{block.eti}</p>}
          {block.slogan && <p className="formation-slogan">{rich(block.slogan)}</p>}
          {block.blocs.map((inner, index) => (
            <BlockView key={index} block={inner} />
          ))}
        </div>
      );
  }
}

export function FormationSectionView({ section }: { section: FormationSection }) {
  return (
    <article id={section.id} className="carte formation-section">
      {section.eti && <p className="formation-eti">{section.eti}</p>}
      {section.titre && <h2>{rich(section.titre)}</h2>}
      {section.blocs.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </article>
  );
}

export function FormationTitle({ html }: { html: string }) {
  return <>{rich(html)}</>;
}
