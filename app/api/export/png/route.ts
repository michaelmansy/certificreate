import type { NextRequest } from "next/server";
import { renderCertificatePng } from "@/lib/puppeteer-browser";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const recipientName = searchParams.get("recipientName") ?? "";
  const course = searchParams.get("course") ?? "";
  const date = searchParams.get("date") ?? "";
  const instructorName = searchParams.get("instructorName") ?? "";

  const printUrl = new URL("/print/certificate", origin);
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
