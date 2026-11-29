import Hero from "@/components/Hero";
import Screens from "@/components/Screens";
import StoreGallery from "@/components/StoreGallery";
import Faq from "@/components/Faq";
import Pricing from "@/components/Pricing";
import FinalCta from "@/components/FinalCta";

// Reads top to bottom the way a player evaluates the app: what it is, what it
// looks like, what it tells you, how it compares, what it costs.
export default function Home() {
  return (
    <main id="content">
      <Hero />
      <Screens />
      <StoreGallery />
      <Faq />
      <Pricing />
      <FinalCta />
    </main>
  );
}
