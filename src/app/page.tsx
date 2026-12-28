
import Navbar from "@/components/Shared/Navbar";
import HeroSection from "@/components/Home/HeroSection";
import FeaturedDoctors from "@/components/Home/FeaturedDoctors";
import BrowseDepartments from "@/components/Home/BrowseDepartments";
import HowItWorks from "@/components/Home/HowItWorks";
import TrustMetrics from "@/components/Home/TrustMetrics";
import Contact from "@/components/Home/Contact";

export const instant = false;

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <FeaturedDoctors />
     <BrowseDepartments/>
     <HowItWorks/>
     <TrustMetrics/>
     <Contact></Contact>
    </main>
  );
}
