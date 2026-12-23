"use server";

import { refresh } from "next/cache";
import {
  bewerbungSchema,
  eingabeSchema,
  type Bewerbung,
  type BewerbungsEingabe,
} from "@/lib/bewerbung";
import { DokumentFehler, lesePdf, speichereAnschreiben, speichereCv } from "@/lib/dokumente";
import { ladeBewerbung, speichereBewerbung, verschiebeInPapierkorb } from "@/lib/speicher";

/** Ergebnis ist eine Fehlermeldung oder null, wenn alles geklappt hat. */
type Ergebnis = string | null;

/** Neu ausgewählte PDFs. null lässt das vorhandene Dokument unverändert. */
export type Uploads = { cv: File | null; anschreiben: File | null };

/** Speichert neue PDFs und trägt ihre Verweise ein. */
async function mitDokumenten(
  eingabe: BewerbungsEingabe,
  uploads: Uploads,
): Promise<BewerbungsEingabe> {
  // Erst beide prüfen, dann speichern
  const cv = uploads.cv && (await lesePdf(uploads.cv, "CV"));
  const anschreiben = uploads.anschreiben && (await lesePdf(uploads.anschreiben, "Anschreiben"));
  return {
    ...eingabe,
    cv: cv ? await speichereCv(cv) : eingabe.cv,
    anschreiben: anschreiben ? await speichereAnschreiben(anschreiben) : eingabe.anschreiben,
  };
}

function fehlertext(fehler: unknown) {
  if (fehler instanceof DokumentFehler) return fehler.message;
  console.error(fehler);
  return "Die Bewerbung konnte nicht gespeichert werden.";
}

export async function legeBewerbungAn(
  eingabe: BewerbungsEingabe,
  uploads: Uploads,
): Promise<Ergebnis> {
  const geprueft = eingabeSchema.safeParse(eingabe);
  if (!geprueft.success) return "Die Eingaben sind ungültig.";

  try {
    const daten = await mitDokumenten(geprueft.data, uploads);
    await speichereBewerbung({ id: crypto.randomUUID(), ...daten });
  } catch (fehler) {
    return fehlertext(fehler);
  }
  refresh();
  return null;
}

/** `vorher` ist der Stand beim Öffnen des Formulars. */
export async function aendereBewerbung(
  vorher: Bewerbung,
  eingabe: BewerbungsEingabe,
  uploads: Uploads,
): Promise<Ergebnis> {
  const alt = bewerbungSchema.safeParse(vorher);
  const neu = eingabeSchema.safeParse(eingabe);
  if (!alt.success || !neu.success) return "Die Eingaben sind ungültig.";

  try {
    const aktuell = await ladeBewerbung(alt.data.id);
    if (JSON.stringify(aktuell) !== JSON.stringify(alt.data)) {
      return "Die Datei wurde inzwischen geändert. Bitte lade die Seite neu und bearbeite den Eintrag noch einmal.";
    }
    const daten = await mitDokumenten(neu.data, uploads);
    await speichereBewerbung({ id: alt.data.id, ...daten });
  } catch (fehler) {
    return fehlertext(fehler);
  }
  refresh();
  return null;
}

export async function loescheBewerbung(id: string): Promise<Ergebnis> {
  const geprueft = bewerbungSchema.shape.id.safeParse(id);
  if (!geprueft.success) return "Die Bewerbung ist ungültig.";

  try {
    await verschiebeInPapierkorb(geprueft.data);
  } catch (fehler) {
    console.error(fehler);
    return "Die Bewerbung konnte nicht gelöscht werden.";
  }
  refresh();
  return null;
}
