import type { NextRequest } from "next/server";
import { renderCertificatePng } from "@/lib/puppeteer-browser";
import { slugify } from "@/lib/slugify";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const recipientName = searchParams.get("recipientName") ?? "";
  const course = searchParams.get("course") ?? "";
  const date = searchParams.get("date") ?? "";
  const instructorName = searchParams.get("instructorName") ?? "";

  // The print route is rendered by Puppeteer in the same process, so it's a
  // same-container hop over plain HTTP on the port Next is actually bound to,
  // not the request's public-facing origin (which behind a TLS-terminating
  // proxy like Render's can carry an https: scheme that this internal port
  // never serves).
  const internalOrigin = `http://localhost:${process.env.PORT ?? "3000"}`;
  const printUrl = new URL("/print/certificate", internalOrigin);
  printUrl.searchParams.set("recipientName", recipientName);
  printUrl.searchParams.set("course", course);
  printUrl.searchParams.set("date", date);
  printUrl.searchParams.set("instructorName", instructorName);

  try {
    const png = await renderCertificatePng(printUrl.toString());
    const slug =
      [recipientName, course].map(slugify).filter(Boolean).join("-") ||
      "certificate";

    const body = new Uint8Array(png.byteLength);
    body.set(png);

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${slug}.png"`,
      },
    });
  } catch (error) {
    console.error("Failed to render certificate PNG", error);
    return Response.json(
      { error: "Failed to render certificate" },
      { status: 500 },
    );
  }
}
