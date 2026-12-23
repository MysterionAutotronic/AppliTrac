import { Suspense } from "react";
import { connection } from "next/server";
import { Container, Loader } from "@mantine/core";
import { BewerbungsUebersicht } from "@/components/BewerbungsUebersicht";
import { ladeBewerbungen } from "@/lib/speicher";

async function Bewerbungen() {
  // Dateien bei jedem Aufruf neu lesen, nicht schon beim Build
  await connection();
  return <BewerbungsUebersicht {...await ladeBewerbungen()} />;
}

export default function Home() {
  return (
    <Container fluid p="lg">
      <Suspense fallback={<Loader />}>
        <Bewerbungen />
      </Suspense>
    </Container>
  );
}