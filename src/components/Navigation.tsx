"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button, Group, Paper, Text } from "@mantine/core";

const seiten = [
  { href: "/", name: "Tabelle" },
  { href: "/statistik", name: "Statistik" },
];

export function Navigation() {
  const pfad = usePathname();

  return (
    <Paper component="nav" aria-label="Hauptnavigation" withBorder radius={0} px="lg" py="xs">
      <Group>
        <Text fw={700} size="lg" mr="md">
          AppliTrac
        </Text>
        {seiten.map(({ href, name }) => (
          <Button
            key={href}
            component={Link}
            href={href}
            variant={pfad === href ? "light" : "subtle"}
            aria-current={pfad === href ? "page" : undefined}
          >
            {name}
          </Button>
        ))}
      </Group>
    </Paper>
  );
}