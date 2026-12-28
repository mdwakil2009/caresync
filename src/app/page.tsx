
import Navbar from "@/components/Shared/Navbar";
import HeroSection from "@/components/Home/HeroSection";
import FeaturedDoctors from "@/components/Home/FeaturedDoctors";

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <FeaturedDoctors />
    </main>
  );
}
