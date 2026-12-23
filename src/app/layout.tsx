import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from "@mantine/core";
import { Navigation } from "@/components/Navigation";

export const metadata: Metadata = {
  title: "AppliTrac",
  description: "Lokaler Bewerbungstracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" {...mantineHtmlProps}>
      <head>
        <meta name="darkreader-lock" />
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <MantineProvider defaultColorScheme="auto">
          <Navigation />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}