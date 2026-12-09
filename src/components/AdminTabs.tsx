"use client";

import { useEffect, useRef } from "react";

/** Les rubriques de l'espace organisateur, sur une seule ligne qui défile ; la rubrique ouverte reste visible. */
export function AdminTabs({ tabs, current, base, badges }: { tabs: readonly { id: string; label: string }[]; current: string; base: string; badges: Record<string, number> }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [current]);
  return (
    <nav ref={nav} className="admin-onglets" aria-label="Rubriques de l'espace organisateur">
      {tabs.map((item) => (
        <a key={item.id} href={`${base}?onglet=${item.id}`} aria-current={current === item.id ? "page" : undefined}>
          {item.label}
          {(badges[item.id] ?? 0) > 0 && <span className="admin-onglet-pastille">{badges[item.id]}</span>}
        </a>
      ))}
    </nav>
  );
}
