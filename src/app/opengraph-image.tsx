import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site-config";
import { getPortraits } from "@/lib/back-office";

export const alt = "The Thoughtful PM: building products with curiosity, clarity & care";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Read the portrait on each request so a new photo in the back office shows without a redeploy.
export const dynamic = "force-dynamic";

async function portraitDataUrl(): Promise<string | null> {
  try {
    const portraits = await getPortraits();
    const src = (portraits.home ?? portraits.about)?.src;
    if (!src) return null;
    const res = await fetch(src, { signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return null;
    // The preview renderer only reads JPEG and PNG; other formats (WebP, AVIF, HEIC) would fail the whole image.
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (type !== "image/jpeg" && type !== "image/png") return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.byteLength > 4_000_000) return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const photo = await portraitDataUrl();

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F7F3ED", color: "#1F1F1F" }}>
        <div style={{ width: photo ? 680 : 1200, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px" }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: "#174C48" }}>{siteConfig.brandName}</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.1 }}>
            <span>Building products with</span>
            <span style={{ color: "#174C48" }}>curiosity, clarity &amp; care.</span>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#77736E" }}>{siteConfig.professionalName} · Product Manager &amp; Consultant</div>
        </div>
        {photo ? (
          <div style={{ width: 520, height: "100%", display: "flex", overflow: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" style={{ width: 520, height: 630, objectFit: "cover", objectPosition: "50% 20%" }} />
          </div>
        ) : null}
      </div>
    ),
    size,
  );
}
