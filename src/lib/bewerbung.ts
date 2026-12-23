import { z } from "zod";

const datum = z.iso.date();
const pflichttext = z.string().trim().min(1);

export const bewerbungSchema = z.object({
  id: z.uuid(),
  firma: pflichttext,
  stelle: pflichttext,
  link: z.url({ protocol: /^https?$/ }).nullable(),
  /** Format: YYYY-MM-DD */
  abgeschickt: datum,
  /** null wird als "N/A" angezeigt */
  rueckmeldung: z.object({ antwort: pflichttext, datum }).nullable(),
  einladungGespraech: z.boolean(),
  eingestellt: z.boolean(),
  ort: z.string().nullable(),
  kanal: z.string().nullable(),
  gehalt: z.string().nullable(),
  /** Versionsnummer, gehört zu data/cv/v<Nummer>.pdf */
  cv: z.number().int().positive().nullable().default(null),
  /** ID, gehört zu data/anschreiben/<ID>.pdf */
  anschreiben: z.uuid().nullable().default(null),
  /** Freitext aus Einträgen vor dem PDF-Upload */
  cvVersion: z.string().nullable().default(null),
  anschreibenVersion: z.string().nullable().default(null),
});

export const eingabeSchema = bewerbungSchema.omit({ id: true });

export type Bewerbung = z.infer<typeof bewerbungSchema>;
export type BewerbungsEingabe = z.infer<typeof eingabeSchema>;
