import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Alert, Container, Grid, GridCol, Loader, Paper, Text, Title } from "@mantine/core";
import { DonutDiagramm } from "@/components/DonutDiagramm";
import { SankeyDiagramm } from "@/components/SankeyDiagramm";
import { ladeBewerbungen } from "@/lib/speicher";
import { zaehleErgebnisse, zaehleFluesse } from "@/lib/statistik";

export const metadata: Metadata = { title: "Statistik – AppliTrac" };

async function Diagramme() {
  await connection();
  const { bewerbungen, problemdateien } = await ladeBewerbungen();

  return (
    <>
      {problemdateien.length > 0 && (
        <Alert color="orange" title="Nicht mitgezählte Dateien in data/bewerbungen" mb="lg">
          {problemdateien.join(", ")}
        </Alert>
      )}
      {bewerbungen.length === 0 ? (
        <Text c="dimmed">Noch keine Bewerbungen.</Text>
      ) : (
        <Grid>
          <GridCol span={{ base: 12, lg: 8 }}>
            <Paper withBorder p="lg">
              <Title order={2} size="h4" mb="md">
                Weg der Bewerbungen
              </Title>
              <SankeyDiagramm fluesse={zaehleFluesse(bewerbungen)} />
            </Paper>
          </GridCol>
          <GridCol span={{ base: 12, lg: 4 }}>
            <Paper withBorder p="lg">
              <Title order={2} size="h4" mb="md">
                Ergebnisse
              </Title>
              <DonutDiagramm anteile={zaehleErgebnisse(bewerbungen)} />
            </Paper>
          </GridCol>
        </Grid>
      )}
    </>
  );
}

export default function Statistik() {
  return (
    <Container fluid p="lg">
      <Title order={1} mb="lg">
        Statistik
      </Title>
      <Suspense fallback={<Loader />}>
        <Diagramme />
      </Suspense>
    </Container>
  );
}
