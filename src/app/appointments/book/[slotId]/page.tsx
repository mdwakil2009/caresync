import { redirect } from "next/navigation";

import { getSlotById } from "@/lib/actions/dashboard/operator.action";

export const instant = false;

type Props = {
  params: Promise<{ slotId: string }>;
};

// Legacy booking links now resolve to the unified doctor details + booking page.
export default async function LegacyBookingRedirectPage({ params }: Props) {
  const { slotId } = await params;
  const slotResult = await getSlotById(slotId);
  const slot = slotResult.success ? slotResult.slot : null;

  if (!slot?.doctorId) {
    redirect("/doctors");
  }

  redirect(
    `/doctors/${encodeURIComponent(String(slot.doctorId))}?slot=${encodeURIComponent(slotId)}`,
  );
}
