import type { Metadata } from "next";
import PcDownload from "@/components/PcDownload";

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

export default function PcPage() {
  return <main id="content"><PcDownload /></main>;
}
