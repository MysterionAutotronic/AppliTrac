"use client";

import { ActionIcon, Anchor, Badge, Group, Table, Text } from "@mantine/core";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import type { Bewerbung } from "@/lib/bewerbung";

/** "2026-12-01" wird zu "01.12.2026" */
function formatDatum(datum: string) {
  return datum.split("-").reverse().join(".");
}

function JaNein({ wert }: { wert: boolean }) {
  return (
    <Badge color={wert ? "green" : "gray"} variant="light">
      {wert ? "Ja" : "Nein"}
    </Badge>
  );
}

type Props = {
  bewerbungen: Bewerbung[];
  onBearbeiten: (bewerbung: Bewerbung) => void;
  onLoeschen: (bewerbung: Bewerbung) => void;
};

export function BewerbungsTabelle({ bewerbungen, onBearbeiten, onLoeschen }: Props) {
  if (bewerbungen.length === 0) {
    return <Text c="dimmed">Noch keine Bewerbungen.</Text>;
  }

  return (
    <Table.ScrollContainer minWidth={1500}>
      <Table striped highlightOnHover verticalSpacing="sm">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Firma</Table.Th>
            <Table.Th>Stelle</Table.Th>
            <Table.Th>Link</Table.Th>
            <Table.Th>Abgeschickt</Table.Th>
            <Table.Th>Rückmeldung</Table.Th>
            <Table.Th>Einladung</Table.Th>
            <Table.Th>Eingestellt</Table.Th>
            <Table.Th>Ort</Table.Th>
            <Table.Th>Kanal</Table.Th>
            <Table.Th>Gehalt</Table.Th>
            <Table.Th>CV</Table.Th>
            <Table.Th>Anschreiben</Table.Th>
            <Table.Th aria-label="Aktionen" />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {bewerbungen.map((b) => (
            <Table.Tr key={b.id}>
              <Table.Td fw={600}>{b.firma}</Table.Td>
              <Table.Td>{b.stelle}</Table.Td>
              <Table.Td>
                {b.link ? (
                  <Anchor href={b.link} target="_blank" rel="noreferrer" size="sm">
                    Anzeige
                  </Anchor>
                ) : (
                  "–"
                )}
              </Table.Td>
              <Table.Td>{formatDatum(b.abgeschickt)}</Table.Td>
              <Table.Td>
                {b.rueckmeldung ? (
                  <>
                    {b.rueckmeldung.antwort}
                    <Text size="xs" c="dimmed">
                      {formatDatum(b.rueckmeldung.datum)}
                    </Text>
                  </>
                ) : (
                  "N/A"
                )}
              </Table.Td>
              <Table.Td>
                <JaNein wert={b.einladungGespraech} />
              </Table.Td>
              <Table.Td>
                <JaNein wert={b.eingestellt} />
              </Table.Td>
              <Table.Td>{b.ort ?? "–"}</Table.Td>
              <Table.Td>{b.kanal ?? "–"}</Table.Td>
              <Table.Td>{b.gehalt ?? "–"}</Table.Td>
              <Table.Td>
                {b.cv ? (
                  <Anchor href={`/dokumente/cv/v${b.cv}`} target="_blank" size="sm">
                    v{b.cv}
                  </Anchor>
                ) : (
                  (b.cvVersion ?? "–")
                )}
              </Table.Td>
              <Table.Td>
                {b.anschreiben ? (
                  <Anchor href={`/dokumente/anschreiben/${b.anschreiben}`} target="_blank" size="sm">
                    Anschreiben
                  </Anchor>
                ) : (
                  (b.anschreibenVersion ?? "–")
                )}
              </Table.Td>
              <Table.Td>
                <Group gap="xs" wrap="nowrap">
                  <ActionIcon
                    variant="subtle"
                    aria-label={`${b.firma}, ${b.stelle} bearbeiten`}
                    onClick={() => onBearbeiten(b)}
                  >
                    <IconPencil size={18} />
                  </ActionIcon>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label={`${b.firma}, ${b.stelle} löschen`}
                    onClick={() => onLoeschen(b)}
                  >
                    <IconTrash size={18} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
