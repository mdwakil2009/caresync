
import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";

import Chatbot from "@/components/chatbot/chatbot";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  fallback: [
    "Noto Sans Bengali",
    "Hind Siliguri",
    "Nirmala UI",
    "Arial",
    "Helvetica",
    "sans-serif",
  ],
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

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        {children}

        <Suspense fallback={null}>
          <Chatbot />
        </Suspense>

        <Toaster
          position="top-center"
          richColors
          closeButton
          duration={4000}
          offset={20}
          mobileOffset={14}
        />
      </body>
    </html>
  );
}
