"use client";

import { useState } from "react";
import { Alert, Button, Group, Modal, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { aendereBewerbung, legeBewerbungAn, type Uploads } from "@/app/actions";
import type { Bewerbung, BewerbungsEingabe } from "@/lib/bewerbung";
import { BewerbungsFormular } from "./BewerbungsFormular";
import { BewerbungsTabelle } from "./BewerbungsTabelle";
import { LoeschenDialog } from "./LoeschenDialog";

type Props = {
  bewerbungen: Bewerbung[];
  problemdateien: string[];
};

export function BewerbungsUebersicht({ bewerbungen, problemdateien }: Props) {
  /** null bedeutet: neue Bewerbung anlegen */
  const [ausgewaehlt, setAusgewaehlt] = useState<Bewerbung | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [offen, { open, close }] = useDisclosure(false);
  const [zuLoeschen, setZuLoeschen] = useState<Bewerbung | null>(null);

  function oeffnen(bewerbung: Bewerbung | null) {
    setAusgewaehlt(bewerbung);
    setFehler(null);
    open();
  }

  async function speichern(eingabe: BewerbungsEingabe, uploads: Uploads) {
    try {
      const meldung = ausgewaehlt
        ? await aendereBewerbung(ausgewaehlt, eingabe, uploads)
        : await legeBewerbungAn(eingabe, uploads);
      setFehler(meldung);
      if (!meldung) close();
    } catch {
      setFehler("Die App ist nicht erreichbar. Läuft der Server noch?");
    }
  }

  return (
    <>
      <Group justify="space-between" mb="lg">
        <Title order={1}>Bewerbungen</Title>
        <Button onClick={() => oeffnen(null)}>Bewerbung hinzufügen</Button>
      </Group>

      {problemdateien.length > 0 && (
        <Alert color="orange" title="Nicht geladene Dateien in data/bewerbungen" mb="lg">
          {problemdateien.join(", ")}
        </Alert>
      )}

      <BewerbungsTabelle
        bewerbungen={bewerbungen}
        onBearbeiten={oeffnen}
        onLoeschen={setZuLoeschen}
      />

      {zuLoeschen && (
        <LoeschenDialog
          key={zuLoeschen.id}
          bewerbung={zuLoeschen}
          onSchliessen={() => setZuLoeschen(null)}
        />
      )}

      <Modal
        opened={offen}
        onClose={close}
        title={ausgewaehlt ? "Bewerbung bearbeiten" : "Bewerbung hinzufügen"}
        size="lg"
        closeOnClickOutside={false}
        closeButtonProps={{ "aria-label": "Schließen" }}
      >
        {fehler && (
          <Alert color="red" mb="md">
            {fehler}
          </Alert>
        )}
        <BewerbungsFormular
          key={ausgewaehlt?.id ?? "neu"}
          startwerte={ausgewaehlt ?? undefined}
          onSpeichern={speichern}
          onAbbrechen={close}
        />
      </Modal>
    </>
  );
}
