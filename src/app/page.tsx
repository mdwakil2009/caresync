
import Navbar from "@/components/Shared/Navbar";
import HeroSection from "@/components/Home/HeroSection";
import FeaturedDoctors from "@/components/Home/FeaturedDoctors";
import BrowseDepartments from "@/components/Home/BrowseDepartments";



export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <FeaturedDoctors />
     <BrowseDepartments/>
    </main>
  );
}
