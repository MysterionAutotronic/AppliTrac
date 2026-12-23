"use client";

import { Table, Tooltip } from "@mantine/core";
import { arc, pie, type PieArcDatum } from "d3";
import type { Anteil } from "@/lib/statistik";
import classes from "./Diagramme.module.css";

const prozent = new Intl.NumberFormat("de-DE", { style: "percent", maximumFractionDigits: 1 });

const ring = pie<Anteil>()
  .sort(null)
  .value((a) => a.anzahl);
const segment = arc<PieArcDatum<Anteil>>().innerRadius(78).outerRadius(120).cornerRadius(3);
const beschriftung = arc<PieArcDatum<Anteil>>().innerRadius(146).outerRadius(146);

/** Kleinere Segmente stehen nur in der Tabelle, sonst überlappen die Zahlen. */
const MINDESTANTEIL = 0.05;

export function DonutDiagramm({ anteile }: { anteile: Anteil[] }) {
  const gesamt = anteile.reduce((summe, a) => summe + a.anzahl, 0);

  return (
    <>
      <svg
        className={classes.diagramm}
        viewBox="-180 -170 360 340"
        role="img"
        aria-label="Ergebnisse der Bewerbungen in Prozent, Werte in der Tabelle darunter"
      >
        {ring(anteile).map((s) => {
          const anteil = s.data.anzahl / gesamt;
          // Gerundet, weil Server und Browser sonst in der letzten Nachkommastelle abweichen
          const [x, y] = beschriftung.centroid(s).map((wert) => wert.toFixed(1));
          return (
            <g key={s.data.id}>
              <Tooltip.Floating label={`${s.data.name}: ${s.data.anzahl} (${prozent.format(anteil)})`}>
                <path
                  className={classes.segment}
                  d={segment(s) ?? undefined}
                  fill={`var(--${s.data.id})`}
                  stroke="var(--mantine-color-body)"
                  strokeWidth={2}
                />
              </Tooltip.Floating>
              {anteil >= MINDESTANTEIL && (
                <text x={x} y={y} textAnchor="middle" dominantBaseline="middle">
                  {prozent.format(anteil)}
                </text>
              )}
            </g>
          );
        })}
        <text className={classes.gross} textAnchor="middle" y={4}>
          {gesamt}
        </text>
        <text textAnchor="middle" y={26}>
          {gesamt === 1 ? "Bewerbung" : "Bewerbungen"}
        </text>
      </svg>

      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Ergebnis</Table.Th>
            <Table.Th ta="right">Anzahl</Table.Th>
            <Table.Th ta="right">Anteil</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {anteile.map((a) => (
            <Table.Tr key={a.id}>
              <Table.Td>
                <svg className={classes.diagramm} style={{ display: "inline", width: 12, marginRight: 8 }} viewBox="0 0 12 12" aria-hidden>
                  <rect width={12} height={12} rx={3} fill={`var(--${a.id})`} />
                </svg>
                {a.name}
              </Table.Td>
              <Table.Td ta="right">{a.anzahl}</Table.Td>
              <Table.Td ta="right">{prozent.format(a.anzahl / gesamt)}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </>
  );
}
