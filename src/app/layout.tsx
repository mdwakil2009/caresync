
import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CareSync — Healthcare, in sync",
    template: "%s | CareSync",
  },
  description:
    "CareSync connects patients with verified doctors — book consultations, manage schedules and run your practice from one place.",
  keywords: [
    "healthcare",
    "doctor booking",
    "appointments",
    "CareSync",
    "telemedicine",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {children}
     <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
