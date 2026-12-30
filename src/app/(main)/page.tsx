
import { Suspense } from "react";

import HeroSection from "@/components/Home/HeroSection";
import FeaturedDoctors from "@/components/Home/FeaturedDoctors";
import FeaturedDoctorsSkeleton from "@/components/Home/FeaturedDoctorsSkeleton";
import BrowseDepartments from "@/components/Home/BrowseDepartments";
import HowItWorks from "@/components/Home/HowItWorks";
import TrustMetrics from "@/components/Home/TrustMetrics";
import Contact from "@/components/Home/Contact";

export default function HomePage() {
  return (
    <main>
      <HeroSection />

      <Suspense fallback={<FeaturedDoctorsSkeleton />}>
        <FeaturedDoctors />
      </Suspense>

      <BrowseDepartments />
      <HowItWorks />
      <TrustMetrics />
      <Contact />
    </main>
  );
}

