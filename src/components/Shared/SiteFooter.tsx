import { cacheLife } from "next/cache";

import Footer from "./Footer";

async function getFooterYear() {
  "use cache";
  cacheLife("days");

  return new Date().getFullYear();
}

/** Server wrapper that passes a stable year into the shared Footer. */
export default async function SiteFooter() {
  const currentYear = await getFooterYear();

  return <Footer currentYear={currentYear} />;
}
