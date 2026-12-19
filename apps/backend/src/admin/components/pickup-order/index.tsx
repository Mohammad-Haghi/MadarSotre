import { Button, Drawer, Skeleton, Text } from "@medusajs/ui";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { sdk } from "../../lib/client";
import { useAdminErrorToast } from "../../lib/notifications";
import type { BankOrder } from "../bank-orders";
import { PaymentStatusChip } from "../payment-status-chip";
import { StatusChip } from "../status-chip";

const formatAmount = (order: BankOrder) =>
  new Intl.NumberFormat("fa-IR", {
    style: "currency",
    currency: order.currency_code,
  }).format(order.total);

export const MobileOrderCard = ({
  order,
  onOpen,
}: {
  order: BankOrder;
  onOpen: () => void;
}) => (
  <div className="bg-ui-bg-base border-ui-border-base min-w-0 space-y-3 rounded-lg border p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Text size="small" weight="plus">
        سفارش {order.display_id.toLocaleString("fa-IR", { useGrouping: false })}
      </Text>
      {order.status === "canceled" ? (
        <StatusChip color="red">لغو شده</StatusChip>
      ) : (
        <PaymentStatusChip status={order.metadata.bank_payment_status} />
      )}
    </div>
    <Text weight="plus" className="break-words">
      {order.username || "نام کاربری ثبت نشده"}
    </Text>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Text size="small" className="text-ui-fg-subtle">
        محل دریافت
      </Text>
      <Text size="small" weight="plus" className="break-words">
        {order.metadata.pickup_location || "ثبت نشده"}
      </Text>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Text size="small" className="text-ui-fg-subtle">
        مبلغ سفارش
      </Text>
      <Text size="small">{formatAmount(order)}</Text>
    </div>
    {order.customer?.phone && (
      <Button
        asChild
        size="small"
        variant="transparent"
        className="min-h-11 w-full"
      >
        <a
          href={`tel:${order.customer.phone}`}
          aria-label={`تماس با ${order.customer.phone}`}
        >
          <Text as="span" size="small" dir="ltr">
            {order.customer.phone}
          </Text>
        </a>
      </Button>
    )}
    <Button
      size="small"
      variant="secondary"
      className="min-h-11 w-full"
      onClick={onOpen}
    >
      مشاهده کالاها و پرداخت
    </Button>
  </div>
);

export const PickupOrderDetails = ({
  order,
  onClose,
  onApprove,
  isApproving,
}: {
  order: BankOrder;
  onClose: () => void;
  onApprove: (order: BankOrder) => void;
  isApproving: boolean;
}) => {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["pickup-order", order.id],
    queryFn: () =>
      sdk.admin.order.retrieve(order.id, {
        fields: "+items.variant_sku,+fulfillments.*",
      }),
    refetchOnMount: "always",
  });
  useAdminErrorToast(error);
  const canceled =
    order.status === "canceled" || data?.order.status === "canceled";
  const paymentStatus = String(
    data?.order.metadata?.bank_payment_status ||
      order.metadata.bank_payment_status,
  );
  const paid = paymentStatus === "paid";
  const activeFulfillments =
    data?.order.fulfillments?.filter(
      (fulfillment) => !fulfillment.canceled_at,
    ) || [];
  const hasDeliveredItems = activeFulfillments.some(
    (fulfillment) => fulfillment.delivered_at,
  );

  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Drawer.Content dir="rtl">
        <Drawer.Header>
          <Drawer.Title>
            سفارش{" "}
            {order.display_id.toLocaleString("fa-IR", { useGrouping: false })}
          </Drawer.Title>
          <Drawer.Description>
            کالاها و پرداخت مشتری را بررسی کنید.
          </Drawer.Description>
        </Drawer.Header>
        <Drawer.Body className="min-h-0 space-y-6 overflow-y-auto px-4 sm:px-6">
          <section className="space-y-3" aria-label="مشخصات مشتری">
            <Text size="small" weight="plus">
              مشتری و محل دریافت
            </Text>
            <Text className="break-words">
              {order.username || "نام کاربری ثبت نشده"}
            </Text>
            <Text size="small">
              {order.metadata.pickup_location || "محل دریافت ثبت نشده"}
            </Text>
            {order.customer?.phone && (
              <Button
                asChild
                size="small"
                variant="secondary"
                className="min-h-11 w-full"
              >
                <a href={`tel:${order.customer.phone}`}>
                  تماس با مشتری{" "}
                  <Text as="span" size="small" dir="ltr">
                    {order.customer.phone}
                  </Text>
                </a>
              </Button>
            )}
          </section>
          <section
            className="space-y-3 border-t pt-4"
            aria-label="کالاهای سفارش"
          >
            <Text size="small" weight="plus">
              کالاهایی که باید آماده کنید
            </Text>
            {isPending ? (
              <div role="status" aria-label="در حال دریافت کالاها">
                <Skeleton className="h-24 w-full" />
              </div>
            ) : error ? (
              <div role="alert" className="space-y-2">
                <Button
                  size="small"
                  variant="secondary"
                  className="min-h-11"
                  onClick={() => void refetch()}
                >
                  تلاش دوباره
                </Button>
              </div>
            ) : data?.order.items?.length ? (
              data.order.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-ui-bg-subtle flex min-w-0 items-start justify-between gap-3 rounded-lg p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <Text size="small" weight="plus" className="break-words">
                      {item.product_title || item.title}
                    </Text>
                    {item.variant_title && (
                      <Text
                        size="small"
                        className="text-ui-fg-subtle break-words"
                      >
                        {item.variant_title}
                      </Text>
                    )}
                    {item.variant_sku && (
                      <Text
                        size="small"
                        className="text-ui-fg-subtle break-all"
                      >
                        کد کالا{" "}
                        <Text as="span" size="small" dir="ltr">
                          {item.variant_sku}
                        </Text>
                      </Text>
                    )}
                  </div>
                  <Text size="small" weight="plus" className="shrink-0">
                    {Number(item.quantity).toLocaleString("fa-IR")} عدد
                  </Text>
                </div>
              ))
            ) : (
              <Text size="small" className="text-ui-fg-subtle">
                کالایی برای این سفارش ثبت نشده است.
              </Text>
            )}
          </section>
          <section
            className="space-y-3 border-t pt-4"
            aria-label="پرداخت سفارش"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Text size="small" weight="plus">
                پرداخت مشتری
              </Text>
              {canceled ? (
                <StatusChip color="red">لغو شده</StatusChip>
              ) : (
                <PaymentStatusChip status={paymentStatus} />
              )}
            </div>
            <Text weight="plus">{formatAmount(order)}</Text>
            <Text size="small" className="text-ui-fg-subtle">
              {canceled
                ? "این سفارش لغو شده است. کالا را تحویل ندهید."
                : paid
                  ? "پرداخت تأیید شده است. پیش از تحویل، مشتری، کالاها و سوابق تحویل را بررسی کنید."
                  : "پرداخت هنوز تأیید نشده است. کالا را تحویل ندهید."}
            </Text>
            {hasDeliveredItems && (
              <Text size="small" className="text-ui-fg-warning">
                برای این سفارش تحویل ثبت شده است. پیش از تحویل دوباره، جزئیات
                سفارش را بررسی کنید.
              </Text>
            )}
            {order.metadata.tracking_code && (
              <div className="space-y-1">
                <Text size="small" className="text-ui-fg-subtle">
                  کد پیگیری واریز
                </Text>
                <Text size="small" className="break-all" dir="ltr">
                  {order.metadata.tracking_code}
                </Text>
              </div>
            )}
            {order.metadata.receipt_file_id && (
              <Button
                asChild
                size="small"
                variant="secondary"
                className="min-h-11 w-full"
              >
                <a
                  href={`/admin/bank-orders/${order.id}/receipt`}
                  target="_blank"
                  rel="noreferrer"
                >
                  باز کردن تصویر رسید
                </a>
              </Button>
            )}
            {!canceled && paymentStatus === "awaiting_approval" && (
              <>
                <Text size="small" className="text-ui-fg-subtle">
                  تصویر رسید را با واریز حساب بانکی تطبیق دهید، سپس تأیید کنید.
                </Text>
                <Button
                  size="small"
                  className="min-h-11 w-full"
                  disabled={isPending || Boolean(error) || isApproving}
                  isLoading={isApproving}
                  onClick={() => onApprove(order)}
                >
                  تأیید پرداخت مشتری
                </Button>
              </>
            )}
          </section>
          <Button
            asChild
            size="small"
            variant="secondary"
            className="min-h-11 w-full"
          >
            <Link to={`/orders/${order.id}`}>جزئیات کامل و ثبت تحویل</Link>
          </Button>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            size="small"
            variant="secondary"
            className="min-h-11 w-full"
            onClick={onClose}
          >
            بازگشت به سفارش‌ها
          </Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer>
  );
};
