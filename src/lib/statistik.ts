import type { Bewerbung } from "./bewerbung";

/** Jede Bewerbung gehört zu genau einem Ergebnis. Die Reihenfolge gilt für beide Diagramme. */
export const ergebnisse = [
  { id: "eingestellt", name: "Eingestellt" },
  { id: "gespraech", name: "Im Gespräch" },
  { id: "absage", name: "Absage" },
  { id: "andere", name: "Andere Rückmeldung" },
  { id: "offen", name: "Keine Rückmeldung" },
] as const;

export type ErgebnisId = (typeof ergebnisse)[number]["id"];

export function ergebnisVon(b: Bewerbung): ErgebnisId {
  if (b.eingestellt) return "eingestellt";
  // Die Antwort ist freier Text, deshalb zählt jede Antwort mit "Absage" darin.
  if (b.rueckmeldung && /absage/i.test(b.rueckmeldung.antwort)) return "absage";
  if (b.einladungGespraech) return "gespraech";
  return b.rueckmeldung ? "andere" : "offen";
}

export type Anteil = { id: ErgebnisId; name: string; anzahl: number };

export function zaehleErgebnisse(bewerbungen: Bewerbung[]): Anteil[] {
  return ergebnisse
    .map(({ id, name }) => ({
      id,
      name,
      anzahl: bewerbungen.filter((b) => ergebnisVon(b) === id).length,
    }))
    .filter(({ anzahl }) => anzahl > 0);
}

export type KnotenId = "bewerbungen" | "einladung" | ErgebnisId;
export type Fluss = { von: KnotenId; nach: KnotenId; anzahl: number };

/** Wege von "Bewerbungen" zum Ergebnis, mit "Einladung" als Zwischenstation. */
export function zaehleFluesse(bewerbungen: Bewerbung[]): Fluss[] {
  const eingeladen = bewerbungen.filter((b) => b.einladungGespraech);
  const ohneEinladung = bewerbungen.filter((b) => !b.einladungGespraech);
  const zuErgebnissen = (von: KnotenId, liste: Bewerbung[]): Fluss[] =>
    zaehleErgebnisse(liste).map(({ id, anzahl }) => ({ von, nach: id, anzahl }));

  return [
    { von: "bewerbungen" as const, nach: "einladung" as const, anzahl: eingeladen.length },
    ...zuErgebnissen("einladung", eingeladen),
    ...zuErgebnissen("bewerbungen", ohneEinladung),
  ].filter(({ anzahl }) => anzahl > 0);
}
