import Hero from "@/components/Hero";
import { PhoneProvider } from "@/components/phone/PhoneState";
import TravelingPhone from "@/components/phone/TravelingPhone";
import FloatingDownload from "@/components/FloatingDownload";
import Screens from "@/components/Screens";
import StoreGallery from "@/components/StoreGallery";
import DailyStats from "@/components/DailyStats";
import Faq from "@/components/Faq";
import Pricing from "@/components/Pricing";
import FinalCta from "@/components/FinalCta";

// Reads top to bottom the way a player evaluates the app: what it is, what it
// looks like, what it tells you, how it compares, what it costs.
export default function Home() {
  return (
    <PhoneProvider>
    <main id="content">
      <TravelingPhone />
      <FloatingDownload />
      <Hero />
      <Screens />
      <StoreGallery />
      <DailyStats />
      <Faq />
      <Pricing />
      <FinalCta />
    </main>
    </PhoneProvider>
  );
}
