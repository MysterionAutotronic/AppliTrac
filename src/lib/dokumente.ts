import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const CV_ORDNER = path.join(process.cwd(), "data", "cv");
const ANSCHREIBEN_ORDNER = path.join(process.cwd(), "data", "anschreiben");
const MAX_BYTES = 10 * 1024 * 1024;

/** Der Text darf der Person direkt angezeigt werden. */
export class DokumentFehler extends Error {}

export async function lesePdf(datei: File, name: string): Promise<Buffer> {
  if (datei.size > MAX_BYTES) throw new DokumentFehler(`${name}: Die Datei ist größer als 10 MB.`);
  const inhalt = Buffer.from(await datei.arrayBuffer());
  if (!inhalt.subarray(0, 1024).includes("%PDF-")) {
    throw new DokumentFehler(`${name}: Die Datei ist kein PDF.`);
  }
  return inhalt;
}

/** Bricht ab, falls die Datei schon existiert, damit nie ein PDF überschrieben wird. */
async function schreibeNeu(ziel: string, inhalt: Buffer) {
  await mkdir(path.dirname(ziel), { recursive: true });
  try {
    await writeFile(ziel, inhalt, { flag: "wx" });
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code !== "EEXIST") await rm(ziel, { force: true });
    throw fehler;
  }
}

/** Gibt die Versionsnummer zurück. Ein inhaltsgleiches PDF behält seine alte Nummer. */
export async function speichereCv(inhalt: Buffer): Promise<number> {
  await mkdir(CV_ORDNER, { recursive: true });
  const versionen = (await readdir(CV_ORDNER))
    .map((name) => Number(/^v([1-9]\d*)\.pdf$/.exec(name)?.[1]))
    .filter((version) => version > 0)
    .sort((a, b) => a - b);

  for (const version of versionen) {
    if (inhalt.equals(await readFile(path.join(CV_ORDNER, `v${version}.pdf`)))) return version;
  }

  const neu = (versionen.at(-1) ?? 0) + 1;
  await schreibeNeu(path.join(CV_ORDNER, `v${neu}.pdf`), inhalt);
  return neu;
}

/** Gibt die ID des gespeicherten Anschreibens zurück. */
export async function speichereAnschreiben(inhalt: Buffer): Promise<string> {
  const id = crypto.randomUUID();
  await schreibeNeu(path.join(ANSCHREIBEN_ORDNER, `${id}.pdf`), inhalt);
  return id;
}

/** Liest ein PDF für die Anzeige. null, wenn Art oder Name ungültig sind oder die Datei fehlt. */
export async function ladeDokument(art: string, name: string) {
  let datei: string;
  let anzeigename: string;
  if (art === "cv" && /^v[1-9]\d*$/.test(name)) {
    datei = path.join(CV_ORDNER, `${name}.pdf`);
    anzeigename = `CV-${name}.pdf`;
  } else if (art === "anschreiben" && z.uuid().safeParse(name).success) {
    datei = path.join(ANSCHREIBEN_ORDNER, `${name}.pdf`);
    anzeigename = "Anschreiben.pdf";
  } else {
    return null;
  }

  try {
    return { inhalt: await readFile(/* turbopackIgnore: true */ datei), anzeigename };
  } catch (fehler) {
    if ((fehler as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw fehler;
  }
}
