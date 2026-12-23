"use client";

import { Anchor, Button, Checkbox, FileInput, Group, SimpleGrid, Stack, TextInput } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "dayjs/locale/de";
import type { Uploads } from "@/app/actions";
import type { BewerbungsEingabe } from "@/lib/bewerbung";

dayjs.extend(customParseFormat);

type Props = {
  /** Vorhandene Werte zum Bearbeiten. Ohne Angabe startet das Formular leer. */
  startwerte?: BewerbungsEingabe;
  onSpeichern: (eingabe: BewerbungsEingabe, uploads: Uploads) => Promise<void>;
  onAbbrechen: () => void;
};

/** Eingabefelder arbeiten mit "" statt null. */
function zuFormularwerten(b?: BewerbungsEingabe) {
  return {
    firma: b?.firma ?? "",
    stelle: b?.stelle ?? "",
    link: b?.link ?? "",
    abgeschickt: (b?.abgeschickt ?? dayjs().format("YYYY-MM-DD")) as string | null,
    antwort: b?.rueckmeldung?.antwort ?? "",
    antwortDatum: (b?.rueckmeldung?.datum ?? null) as string | null,
    einladungGespraech: b?.einladungGespraech ?? false,
    eingestellt: b?.eingestellt ?? false,
    ort: b?.ort ?? "",
    kanal: b?.kanal ?? "",
    gehalt: b?.gehalt ?? "",
    cvDatei: null as File | null,
    anschreibenDatei: null as File | null,
  };
}

type Formularwerte = ReturnType<typeof zuFormularwerten>;

function textOderNull(text: string) {
  return text.trim() || null;
}

function zuEingabe(w: Formularwerte, startwerte?: BewerbungsEingabe): BewerbungsEingabe {
  const antwort = textOderNull(w.antwort);
  return {
    firma: w.firma.trim(),
    stelle: w.stelle.trim(),
    link: textOderNull(w.link),
    abgeschickt: w.abgeschickt ?? "",
    rueckmeldung: antwort && w.antwortDatum ? { antwort, datum: w.antwortDatum } : null,
    einladungGespraech: w.einladungGespraech,
    eingestellt: w.eingestellt,
    ort: textOderNull(w.ort),
    kanal: textOderNull(w.kanal),
    gehalt: textOderNull(w.gehalt),
    // Neue PDFs trägt der Server ein, hier bleiben die vorhandenen Verweise
    cv: startwerte?.cv ?? null,
    anschreiben: startwerte?.anschreiben ?? null,
    cvVersion: startwerte?.cvVersion ?? null,
    anschreibenVersion: startwerte?.anschreibenVersion ?? null,
  };
}

/** Liest getippte Daten in deutscher Schreibweise, z. B. "1.12.2026". */
function leseDatum(text: string) {
  const datum = dayjs(text.trim(), ["DD.MM.YYYY", "D.M.YYYY", "D.M.YY"], true);
  return datum.isValid() ? datum.format("YYYY-MM-DD") : null;
}

const datumsfeld = {
  valueFormat: "DD.MM.YYYY",
  placeholder: "TT.MM.JJJJ",
  locale: "de",
  dateParser: leseDatum,
};

function istWebadresse(text: string) {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol);
  } catch {
    return false;
  }
}

function pruefePdf(datei: File | null) {
  if (!datei) return null;
  if (datei.type !== "application/pdf") return "Bitte eine PDF-Datei auswählen";
  return datei.size > 10 * 1024 * 1024 ? "Höchstens 10 MB" : null;
}

/** Zeigt beim Bearbeiten das vorhandene PDF. */
function Vorhanden({ href, name }: { href: string; name: string }) {
  return (
    <>
      Aktuell:{" "}
      <Anchor href={href} target="_blank" size="xs">
        {name}
      </Anchor>
    </>
  );
}

export function BewerbungsFormular({ startwerte, onSpeichern, onAbbrechen }: Props) {
  const form = useForm<Formularwerte>({
    mode: "uncontrolled",
    initialValues: zuFormularwerten(startwerte),
    validate: {
      firma: (wert) => (wert.trim() ? null : "Bitte Firma angeben"),
      stelle: (wert) => (wert.trim() ? null : "Bitte Stelle angeben"),
      link: (wert) =>
        !wert.trim() || istWebadresse(wert.trim())
          ? null
          : "Bitte vollständige Adresse mit https:// angeben",
      abgeschickt: (wert) => (wert ? null : "Bitte Datum angeben"),
      antwort: (wert, werte) =>
        werte.antwortDatum && !wert.trim() ? "Bitte Antwort angeben" : null,
      antwortDatum: (wert, werte) => {
        if (werte.antwort.trim() && !wert) return "Bitte Datum angeben";
        if (wert && werte.abgeschickt && wert < werte.abgeschickt) {
          return "Liegt vor dem Abschicken";
        }
        return null;
      },
      cvDatei: pruefePdf,
      anschreibenDatei: pruefePdf,
    },
  });

  function absenden(werte: Formularwerte) {
    return onSpeichern(zuEingabe(werte, startwerte), {
      cv: werte.cvDatei,
      anschreiben: werte.anschreibenDatei,
    });
  }

  return (
    <form noValidate onSubmit={form.onSubmit(absenden)}>
      <Stack>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput label="Firma" withAsterisk data-autofocus key={form.key("firma")} {...form.getInputProps("firma")} />
          <TextInput label="Stelle" withAsterisk key={form.key("stelle")} {...form.getInputProps("stelle")} />
          <DateInput label="Abgeschickt" withAsterisk {...datumsfeld} key={form.key("abgeschickt")} {...form.getInputProps("abgeschickt")} />
          <TextInput label="Link" type="url" placeholder="https://" key={form.key("link")} {...form.getInputProps("link")} />
          <TextInput label="Ort" key={form.key("ort")} {...form.getInputProps("ort")} />
          <TextInput label="Kanal" placeholder="z. B. LinkedIn" key={form.key("kanal")} {...form.getInputProps("kanal")} />
          <TextInput label="Gehalt" key={form.key("gehalt")} {...form.getInputProps("gehalt")} />
        </SimpleGrid>

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <FileInput
            label="CV"
            accept="application/pdf"
            placeholder="PDF auswählen"
            clearable
            inputWrapperOrder={["label", "input", "description", "error"]}
            description={startwerte?.cv && <Vorhanden href={`/dokumente/cv/v${startwerte.cv}`} name={`v${startwerte.cv}`} />}
            key={form.key("cvDatei")}
            {...form.getInputProps("cvDatei")}
          />
          <FileInput
            label="Anschreiben"
            accept="application/pdf"
            placeholder="PDF auswählen"
            clearable
            inputWrapperOrder={["label", "input", "description", "error"]}
            description={startwerte?.anschreiben && <Vorhanden href={`/dokumente/anschreiben/${startwerte.anschreiben}`} name="Anschreiben" />}
            key={form.key("anschreibenDatei")}
            {...form.getInputProps("anschreibenDatei")}
          />
        </SimpleGrid>

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput label="Rückmeldung" placeholder="N/A" key={form.key("antwort")} {...form.getInputProps("antwort")} />
          <DateInput label="Rückmeldung am" clearable {...datumsfeld} key={form.key("antwortDatum")} {...form.getInputProps("antwortDatum")} />
        </SimpleGrid>

        <Group>
          <Checkbox label="Einladung zum Gespräch" key={form.key("einladungGespraech")} {...form.getInputProps("einladungGespraech", { type: "checkbox" })} />
          <Checkbox label="Eingestellt" key={form.key("eingestellt")} {...form.getInputProps("eingestellt", { type: "checkbox" })} />
        </Group>

        <Group justify="flex-end">
          <Button variant="default" onClick={onAbbrechen}>
            Abbrechen
          </Button>
          <Button type="submit" loading={form.submitting}>
            Speichern
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
