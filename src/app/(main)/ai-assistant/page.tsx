import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import AIAssistantClient from "./ai-assistant-client";

export const metadata: Metadata = {
  title: "AI Assistant",
  description: "Chat with CareSync AI for general health information and help navigating CareSync.",
};

function AssistantLoading() {
  return (
    <div role="status" className="cs-page-bg flex h-[calc(100dvh-66px)] items-center justify-center gap-3 text-sm text-ink-soft sm:h-[calc(100dvh-68px)]">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand/20 border-t-brand motion-reduce:animate-none" />
      Loading CareSync AI…
    </div>
  );
}

async function AssistantGate() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) redirect("/login");

  return <AIAssistantClient userName={session.user.name || "CareSync user"} />;
}

export default function AIAssistantPage() {
  return (
    <Suspense fallback={<AssistantLoading />}>
      <AssistantGate />
    </Suspense>
  );
}
