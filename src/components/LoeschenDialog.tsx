"use client";

import { useState } from "react";
import { Alert, Button, Group, Modal, Text } from "@mantine/core";
import { loescheBewerbung } from "@/app/actions";
import type { Bewerbung } from "@/lib/bewerbung";

type Props = {
  bewerbung: Bewerbung;
  onSchliessen: () => void;
};

export function LoeschenDialog({ bewerbung, onSchliessen }: Props) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  async function loeschen() {
    setLaeuft(true);
    try {
      const meldung = await loescheBewerbung(bewerbung.id);
      if (!meldung) return onSchliessen();
      setFehler(meldung);
    } catch {
      setFehler("Die App ist nicht erreichbar. Läuft der Server noch?");
    }
    setLaeuft(false);
  }

  return (
    <Modal
      opened
      onClose={onSchliessen}
      title="Bewerbung löschen?"
      centered
      closeButtonProps={{ "aria-label": "Schließen" }}
    >
      {fehler && (
        <Alert color="red" mb="md">
          {fehler}
        </Alert>
      )}
      <Text>
        <strong>{bewerbung.firma}</strong>, {bewerbung.stelle}
      </Text>
      <Text size="sm" c="dimmed" mt="xs">
        Der Eintrag wird nach data/papierkorb verschoben. Die PDFs bleiben erhalten.
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onSchliessen} data-autofocus>
          Abbrechen
        </Button>
        <Button color="red" onClick={loeschen} loading={laeuft}>
          Löschen
        </Button>
      </Group>
    </Modal>
  );
}
