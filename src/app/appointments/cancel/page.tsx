import CancelPaymentView from "@/components/appointments/cancel-payment-view";

export const instant = false;

type Props = {
  searchParams: Promise<{ appointment_id?: string | string[] }>;
};

export default async function AppointmentCancelPage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const rawAppointmentId = resolvedSearchParams?.appointment_id;
  const appointmentId =
    (Array.isArray(rawAppointmentId)
      ? rawAppointmentId[0]
      : rawAppointmentId
    )
      ?.trim()
      .slice(0, 120) || null;

  return <CancelPaymentView appointmentId={appointmentId} />;
}
