import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types";
import { Container, Heading, Text } from "@medusajs/ui";
import { Link } from "react-router-dom";
import { PaymentStatusChip } from "../components/payment-status-chip";
const BankOrder = ({ data }: DetailWidgetProps<AdminOrder>) => {
  const metadata = data.metadata;
  if (!metadata?.bank_payment_status) return <div data-admin-order-details />;
  return (
    <Container data-admin-order-details dir="rtl" className="min-w-0 space-y-3 p-4 sm:p-6">
      <Heading level="h2">پرداخت بانکی و دریافت حضوری</Heading>
      <PaymentStatusChip status={String(metadata.bank_payment_status)} />
      <Text>{String(metadata.pickup_location || "")}</Text>
      <Text className="break-all" dir="ltr">{String(metadata.tracking_code || "")}</Text>
      <Link to="/bank-orders" className="underline">
        بررسی و تأیید رسیدها
      </Link>
    </Container>
  );
};
export const config = defineWidgetConfig({ zone: "order.details.before" });

export default BankOrder;
