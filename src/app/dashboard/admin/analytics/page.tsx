
import type { Metadata } from "next";
import AdminAnalyticsContent from "./AdminAnalyticsContent";

export const metadata: Metadata = {
  title: "Analytics",
  description: "CareSync platform analytics.",
};

export default function AdminAnalyticsPage() {
  return <AdminAnalyticsContent />;
}
