"use client";

import { Tooltip } from "@mantine/core";
import { sankey, sankeyLinkHorizontal } from "d3-sankey";
import { ergebnisse, type Fluss, type KnotenId } from "@/lib/statistik";
import classes from "./Diagramme.module.css";

type Knoten = { id: KnotenId; name: string };
type Kante = { source: KnotenId; target: KnotenId; value: number };

const alleKnoten: Knoten[] = [
  { id: "bewerbungen", name: "Bewerbungen" },
  { id: "einladung", name: "Einladung" },
  ...ergebnisse,
];

const BREITE = 900;
const HOEHE = 420;
const RAND_RECHTS = 190;

const pfad = sankeyLinkHorizontal<Knoten, Kante>();

function berechne(fluesse: Fluss[]) {
  const benutzt = new Set(fluesse.flatMap(({ von, nach }) => [von, nach]));
  return sankey<Knoten, Kante>()
    .nodeId((k) => k.id)
    .nodeSort(null)
    .nodeWidth(14)
    .nodePadding(28)
    .extent([
      [0, 24],
      [BREITE - RAND_RECHTS, HOEHE - 16],
    ])({
    // d3-sankey verändert die Objekte, deshalb Kopien
    nodes: alleKnoten.filter((k) => benutzt.has(k.id)).map((k) => ({ ...k })),
    links: fluesse.map(({ von, nach, anzahl }) => ({ source: von, target: nach, value: anzahl })),
  });
}

function nameVon(id: KnotenId) {
  return alleKnoten.find((k) => k.id === id)?.name ?? id;
}

export function SankeyDiagramm({ fluesse }: { fluesse: Fluss[] }) {
  const { nodes, links } = berechne(fluesse);
  const beschreibung = fluesse
    .map(({ von, nach, anzahl }) => `${nameVon(von)} zu ${nameVon(nach)}: ${anzahl}`)
    .join(", ");

  return (
    <svg
      className={classes.diagramm}
      viewBox={`0 0 ${BREITE} ${HOEHE}`}
      role="img"
      aria-label={`Weg der Bewerbungen. ${beschreibung}`}
    >
      {links.map((kante) => {
        const von = kante.source as Knoten;
        const nach = kante.target as Knoten;
        return (
          <Tooltip.Floating
            key={`${von.id}-${nach.id}`}
            label={`${von.name} → ${nach.name}: ${kante.value}`}
          >
            <path
              className={classes.fluss}
              d={pfad(kante) ?? undefined}
              stroke={`var(--${nach.id})`}
              strokeWidth={Math.max(1, kante.width ?? 0)}
            />
          </Tooltip.Floating>
        );
      })}
      {nodes.map((k) => {
        const { x0 = 0, x1 = 0, y0 = 0, y1 = 0 } = k;
        const amEnde = k.sourceLinks?.length === 0;
        return (
          <g key={k.id}>
            <rect x={x0} y={y0} width={x1 - x0} height={Math.max(1, y1 - y0)} rx={2} fill={`var(--${k.id})`} />
            <text
              x={amEnde ? x1 + 8 : x0}
              y={amEnde ? (y0 + y1) / 2 : y0 - 8}
              dominantBaseline={amEnde ? "middle" : undefined}
            >
              {k.name}: <tspan fontWeight={700}>{k.value}</tspan>
            </text>
          </g>
        );
      })}
    </svg>
  );
}
