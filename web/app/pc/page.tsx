import type { Metadata } from "next";
import PcDownload from "@/components/PcDownload";
import { fetchPcReleaseServer } from "@/lib/pc-release";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "ValSync PC for Windows and Linux",
  description:
    "Download ValSync PC: your VALORANT rank, matches and round timelines on Windows and Linux. Included with VALSYNC Premium+.",
  alternates: { canonical: "/pc.html" },
  openGraph: {
    title: "ValSync PC | VALSYNC",
    description: "Your VALORANT rank, matches and round timelines on Windows and Linux. Included with VALSYNC Premium+.",
    url: "/pc.html",
    siteName: "VALSYNC",
    type: "website",
    images: ["https://www.valsync.website/og-image.png"],
  },
};

export default async function PcPage() {
  const release = await fetchPcReleaseServer();
  return <main id="content"><PcDownload initialRelease={release} /></main>;
}
