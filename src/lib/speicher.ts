import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { bewerbungSchema, type Bewerbung } from "./bewerbung";

const ORDNER = path.join(process.cwd(), "data", "bewerbungen");
const PAPIERKORB = path.join(process.cwd(), "data", "papierkorb");

function dateipfad(id: string) {
  return path.join(ORDNER, `${id}.json`);
}

export async function ladeBewerbung(id: string): Promise<Bewerbung> {
  const bewerbung = bewerbungSchema.parse(JSON.parse(await readFile(dateipfad(id), "utf8")));
  if (bewerbung.id !== id) throw new Error("Dateiname und ID passen nicht zusammen");
  return bewerbung;
}

/** Liest alle Dateien. Unlesbare Dateien und Konfliktkopien landen in `problemdateien`. */
export async function ladeBewerbungen() {
  let namen: string[];
  try {
    namen = (await readdir(ORDNER)).filter((name) => name.endsWith(".json"));
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code !== "ENOENT") throw fehler;
    namen = [];
  }

  const bewerbungen: Bewerbung[] = [];
  const problemdateien: string[] = [];

  await Promise.all(
    namen.map(async (name) => {
      try {
        bewerbungen.push(await ladeBewerbung(path.basename(name, ".json")));
      } catch {
        problemdateien.push(name);
      }
    }),
  );

  bewerbungen.sort(
    (a, b) => b.abgeschickt.localeCompare(a.abgeschickt) || a.firma.localeCompare(b.firma, "de"),
  );
  return { bewerbungen, problemdateien: problemdateien.sort() };
}

/** Schreibt erst eine temporäre Datei, damit nie eine halbe Datei zurückbleibt. */
export async function speichereBewerbung(bewerbung: Bewerbung) {
  await mkdir(ORDNER, { recursive: true });
  const ziel = dateipfad(bewerbung.id);
  const temporaer = `${ziel}.${crypto.randomUUID()}.tmp`;
  try {
    await writeFile(temporaer, `${JSON.stringify(bewerbung, null, 2)}\n`, "utf8");
    await rename(temporaer, ziel);
  } catch (fehler) {
    await rm(temporaer, { force: true });
    throw fehler;
  }
}

/** Verschiebt die Datei nach data/papierkorb/. Fehlt sie schon, ist nichts zu tun. */
export async function verschiebeInPapierkorb(id: string) {
  await mkdir(PAPIERKORB, { recursive: true });
  try {
    await rename(dateipfad(id), path.join(PAPIERKORB, `${id}.json`));
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code !== "ENOENT") throw fehler;
  }
}
