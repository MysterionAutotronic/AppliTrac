import { ladeDokument } from "@/lib/dokumente";

export async function GET(_anfrage: Request, ctx: RouteContext<"/dokumente/[art]/[name]">) {
  const { art, name } = await ctx.params;
  const dokument = await ladeDokument(art, name);
  if (!dokument) return new Response("Dokument nicht gefunden", { status: 404 });

  return new Response(new Uint8Array(dokument.inhalt), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${dokument.anzeigename}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-cache",
    },
  });
}
