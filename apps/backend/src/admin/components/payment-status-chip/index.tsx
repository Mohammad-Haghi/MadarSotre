import { StatusChip } from "../status-chip";

export const paymentStatuses = {
  awaiting_payment: { label: "در انتظار پرداخت", color: "orange" },
  awaiting_approval: { label: "در انتظار تایید", color: "blue" },
  paid: { label: "پرداخت شده", color: "green" },
  no_payment_required: { label: "عدم نیاز به پرداخت", color: "grey" },
} as const;

export const PaymentStatusChip = ({ status }: { status: string }) => {
  const paymentStatus = Object.prototype.hasOwnProperty.call(paymentStatuses, status)
    ? paymentStatuses[status as keyof typeof paymentStatuses]
    : undefined;

  return (
    <StatusChip color={paymentStatus?.color || "grey"}>
      {paymentStatus?.label || "−"}
    </StatusChip>
  );
};
