import {
  Button,
  Container,
  DataTable,
  Drawer,
  Input,
  Label,
  Prompt,
  Select,
  Skeleton,
  Text,
  toast,
  createDataTableColumnHelper,
  useDataTable,
} from "@medusajs/ui";
import type {
  DataTableFilter,
  DataTableFilteringState,
  DataTablePaginationState,
} from "@medusajs/ui";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { sdk } from "../../lib/client";
import { notifyAdminError, useAdminErrorToast } from "../../lib/notifications";
import { PaymentStatusChip, paymentStatuses } from "../payment-status-chip";
import { MobileOrderCard, PickupOrderDetails } from "../pickup-order";

export type BankOrder = {
  id: string;
  display_id: number;
  username: string;
  customer?: { phone?: string };
  total: number;
  currency_code: string;
  status: string;
  metadata: {
    bank_payment_status: string;
    pickup_location: string;
    tracking_code?: string;
    receipt_file_id?: string;
  };
};

const columnHelper = createDataTableColumnHelper<BankOrder>();
const tableFilters: DataTableFilter[] = [
  {
    id: "username",
    label: "نام کاربری",
    type: "string",
    placeholder: "نام کاربری",
  },
  {
    id: "phone",
    label: "شماره موبایل",
    type: "string",
    placeholder: "شماره موبایل",
  },
  {
    id: "status",
    label: "وضعیت پرداخت",
    type: "radio",
    options: Object.entries(paymentStatuses).map(([value, { label }]) => ({
      value,
      label,
    })),
  },
];

const BankOrders = ({ embedded = false }: { embedded?: boolean }) => {
  const queryClient = useQueryClient();
  const [filtering, setFiltering] = useState<DataTableFilteringState>({});
  const [search, setSearch] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<BankOrder | null>(null);
  const [approvalOrder, setApprovalOrder] = useState<BankOrder | null>(null);
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const offset = pagination.pageIndex * pagination.pageSize;
  const query = new URLSearchParams();
  for (const key of ["username", "phone", "status"]) {
    const value = filtering[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  const queryString = query.toString();
  const { data, isPending, isFetching, error, refetch } = useQuery({
    queryKey: ["bank-orders", queryString, offset],
    queryFn: ({ signal }) =>
      sdk.client.fetch<{ orders: BankOrder[]; count: number }>(
        `/admin/bank-orders?${queryString}&offset=${offset}`,
        { signal },
      ),
    refetchInterval: 60_000,
  });
  useAdminErrorToast(error);
  const {
    mutate,
    isPending: isApproving,
    variables,
  } = useMutation({
    mutationFn: (id: string) =>
      sdk.client.fetch(`/admin/bank-orders/${id}/approve`, { method: "POST" }),
    onSuccess: async () => {
      toast.success("پرداخت مشتری تأیید شد.", { position: "top-center" });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bank-orders"] }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["pickup-order"] }),
      ]);
    },
    onError: (error) => notifyAdminError(error),
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("display_id", {
        header: "سفارش",
        align: "right",
        cell: ({ row, getValue }) => (
          <Button asChild size="small" variant="transparent">
            <Link to={`/orders/${row.original.id}`}>
              #{getValue().toLocaleString("fa-IR", { useGrouping: false })}
            </Link>
          </Button>
        ),
      }),
      columnHelper.accessor("username", {
        header: "نام کاربری",
        align: "right",
        cell: ({ getValue }) => getValue() || "−",
      }),
      columnHelper.accessor("customer.phone", {
        header: "شماره موبایل",
        align: "right",
        cell: ({ getValue }) => (
          <Text size="small" dir="ltr">
            {getValue() || "−"}
          </Text>
        ),
      }),
      columnHelper.accessor("metadata.pickup_location", {
        header: "محل دریافت",
        align: "right",
        cell: ({ getValue }) => getValue() || "−",
      }),
      columnHelper.accessor("total", {
        header: "مبلغ",
        align: "right",
        cell: ({ row, getValue }) =>
          new Intl.NumberFormat("fa-IR", {
            style: "currency",
            currency: row.original.currency_code,
          }).format(getValue()),
      }),
      columnHelper.accessor("metadata.bank_payment_status", {
        header: "وضعیت پرداخت",
        align: "right",
        cell: ({ getValue }) => <PaymentStatusChip status={getValue()} />,
      }),
      columnHelper.accessor("metadata.tracking_code", {
        header: "کد پیگیری",
        align: "right",
        cell: ({ getValue }) => getValue() || "−",
      }),
      columnHelper.display({
        id: "receipt",
        header: "رسید",
        cell: ({ row: { original: order } }) =>
          order.metadata.receipt_file_id ? (
            <Button asChild size="small" variant="secondary">
              <a
                href={`/admin/bank-orders/${order.id}/receipt`}
                target="_blank"
                rel="noreferrer"
              >
                مشاهده رسید
              </a>
            </Button>
          ) : (
            "−"
          ),
      }),
      columnHelper.display({
        id: "approval",
        header: "تأیید",
        cell: ({ row: { original: order } }) =>
          order.status !== "canceled" &&
          order.metadata.bank_payment_status === "awaiting_approval" ? (
            <Button
              size="small"
              variant="secondary"
              disabled={isApproving}
              isLoading={isApproving && variables === order.id}
              onClick={() => setApprovalOrder(order)}
            >
              تأیید رسید
            </Button>
          ) : (
            "−"
          ),
      }),
    ],
    [isApproving, variables],
  );

  const table = useDataTable({
    data: data?.orders || [],
    columns,
    getRowId: (order) => order.id,
    rowCount: data?.count || 0,
    isLoading: isPending,
    filters: tableFilters,
    filtering: {
      state: filtering,
      onFilteringChange: (next) => {
        setPagination((current) => ({ ...current, pageIndex: 0 }));
        setFiltering(next);
      },
    },
    pagination: { state: pagination, onPaginationChange: setPagination },
  });

  return (
    <Container dir="rtl" className="min-w-0 divide-y p-0">
      <div className="hidden flex-wrap items-center justify-between gap-3 px-6 py-4 md:flex">
        <div className="min-w-0 space-y-1">
          <Text size="small" leading="compact" weight="plus">
            {embedded ? "پرداخت سفارش‌ها" : "بررسی و تحویل سفارش‌ها"}
          </Text>
          <Text size="small" className="text-ui-fg-subtle">
            مشتری را پیدا کنید و کالاها و پرداخت را بررسی کنید.
          </Text>
        </div>
        <div className="flex flex-wrap gap-2">
          {embedded && (
            <Button
              asChild
              size="small"
              variant="secondary"
              className="min-h-11 md:min-h-0"
            >
              <Link to="/bank-orders">نمای ساده سفارش‌ها</Link>
            </Button>
          )}
          <Button
            size="small"
            variant="secondary"
            isLoading={isFetching}
            onClick={() => void refetch()}
            className="min-h-11 md:min-h-0"
          >
            تازه‌سازی
          </Button>
        </div>
      </div>
      <div className="md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <Text size="small" weight="plus">
            سفارش‌ها
          </Text>
          <Button
            size="small"
            variant="secondary"
            className="min-h-11"
            onClick={() => setMobileFiltersOpen(true)}
          >
            {Object.keys(filtering).length
              ? "جستجو و فیلتر • فعال"
              : "جستجو و فیلتر"}
          </Button>
        </div>
        <Drawer open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <Drawer.Content dir="rtl">
            <Drawer.Header>
              <Drawer.Title>جستجو و فیلتر سفارش‌ها</Drawer.Title>
              <Drawer.Description>
                نام مشتری یا شماره موبایل را وارد کنید.
              </Drawer.Description>
            </Drawer.Header>
            <Drawer.Body className="min-h-0 overflow-y-auto px-4">
              <form
                id={
                  embedded ? "embedded-mobile-filters" : "pickup-mobile-filters"
                }
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  const value = search.trim();
                  const isPhone = /^[\d\s+۰-۹٠-٩()-]+$/.test(value);
                  const next: DataTableFilteringState = {};
                  if (filtering.status) next.status = filtering.status;
                  if (value) next[isPhone ? "phone" : "username"] = value;
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                  setFiltering(next);
                  setMobileFiltersOpen(false);
                }}
              >
                <div className="space-y-2">
                  <Label
                    htmlFor={
                      embedded ? "embedded-order-search" : "pickup-order-search"
                    }
                  >
                    نام کاربری یا شماره موبایل
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id={
                        embedded
                          ? "embedded-order-search"
                          : "pickup-order-search"
                      }
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      className="h-11 min-w-0"
                      placeholder="نام کاربری یا شماره موبایل"
                      autoComplete="off"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor={
                      embedded
                        ? "embedded-payment-status"
                        : "pickup-payment-status"
                    }
                  >
                    وضعیت پرداخت
                  </Label>
                  <Select
                    value={
                      typeof filtering.status === "string"
                        ? filtering.status
                        : "all"
                    }
                    onValueChange={(value) => {
                      const next = { ...filtering };
                      if (value === "all") delete next.status;
                      else next.status = value;
                      setPagination((current) => ({
                        ...current,
                        pageIndex: 0,
                      }));
                      setFiltering(next);
                    }}
                  >
                    <Select.Trigger
                      id={
                        embedded
                          ? "embedded-payment-status"
                          : "pickup-payment-status"
                      }
                      className="h-11"
                    >
                      <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                      <Select.Item value="all">همه سفارش‌ها</Select.Item>
                      {Object.entries(paymentStatuses).map(
                        ([value, { label }]) => (
                          <Select.Item key={value} value={value}>
                            {label}
                          </Select.Item>
                        ),
                      )}
                    </Select.Content>
                  </Select>
                </div>
                {Object.keys(filtering).length > 0 && (
                  <Button
                    size="small"
                    variant="transparent"
                    className="min-h-11"
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFiltering({});
                      setPagination((current) => ({
                        ...current,
                        pageIndex: 0,
                      }));
                    }}
                  >
                    نمایش همه سفارش‌ها
                  </Button>
                )}
              </form>
              <div className="mt-6 flex flex-col gap-3 border-t pt-4">
                <Button
                  size="small"
                  variant="secondary"
                  className="min-h-11"
                  isLoading={isFetching}
                  onClick={() => void refetch()}
                >
                  تازه‌سازی سفارش‌ها
                </Button>
                {embedded && (
                  <Button
                    asChild
                    size="small"
                    variant="secondary"
                    className="min-h-11"
                  >
                    <Link to="/bank-orders">نمای ساده سفارش‌ها</Link>
                  </Button>
                )}
              </div>
            </Drawer.Body>
            <Drawer.Footer>
              <Button
                size="small"
                className="min-h-11 w-full"
                type="submit"
                form={
                  embedded ? "embedded-mobile-filters" : "pickup-mobile-filters"
                }
              >
                نمایش سفارش‌ها
              </Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer>
        <div
          className="space-y-3 px-4 pb-4"
          aria-live="polite"
          aria-busy={isPending}
        >
          {isPending ? (
            <>
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </>
          ) : data?.orders.length ? (
            data.orders.map((order) => (
              <MobileOrderCard
                key={order.id}
                order={order}
                onOpen={() => setSelectedOrder(order)}
              />
            ))
          ) : (
            !error && (
              <Text size="small" className="py-6 text-center text-ui-fg-subtle">
                سفارشی پیدا نشد. نام یا شماره را بررسی کنید.
              </Text>
            )
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4">
          <Text size="small" className="text-ui-fg-subtle">
            {(data?.count || 0).toLocaleString("fa-IR")} سفارش
          </Text>
          <div className="flex gap-2">
            <Button
              size="small"
              variant="secondary"
              className="min-h-11"
              disabled={isFetching || pagination.pageIndex === 0}
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  pageIndex: current.pageIndex - 1,
                }))
              }
            >
              قبلی
            </Button>
            <Button
              size="small"
              variant="secondary"
              className="min-h-11"
              disabled={isFetching || offset + 20 >= (data?.count || 0)}
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  pageIndex: current.pageIndex + 1,
                }))
              }
            >
              بعدی
            </Button>
          </div>
        </div>
      </div>
      <div className="hidden min-w-0 md:block">
        <DataTable instance={table}>
          <DataTable.Toolbar translations={{ clearAll: "پاک کردن فیلترها" }}>
            <DataTable.FilterMenu tooltip="فیلتر سفارش‌ها" />
          </DataTable.Toolbar>
          <div className="overflow-x-auto">
            <DataTable.Table
              emptyState={{
                empty: {
                  heading: "سفارشی پیدا نشد",
                  description:
                    "سفارش‌های پرداخت بانکی اینجا نمایش داده می‌شوند.",
                },
                filtered: {
                  heading: "سفارشی پیدا نشد",
                  description: "فیلترها را تغییر دهید و دوباره بررسی کنید.",
                },
              }}
            />
          </div>
          <DataTable.Pagination
            translations={{
              of: "از",
              results: "سفارش",
              pages: "صفحه",
              prev: "قبلی",
              next: "بعدی",
            }}
          />
        </DataTable>
      </div>
      {selectedOrder && (
        <PickupOrderDetails
          order={
            data?.orders.find((order) => order.id === selectedOrder.id) ||
            selectedOrder
          }
          onClose={() => setSelectedOrder(null)}
          onApprove={(order) => setApprovalOrder(order)}
          isApproving={isApproving}
        />
      )}
      <Prompt
        variant="confirmation"
        open={Boolean(approvalOrder)}
        onOpenChange={(open) => {
          if (!open) setApprovalOrder(null);
        }}
      >
        <Prompt.Content
          className="max-w-[calc(100vw-2rem)] sm:max-w-md"
          dir="rtl"
        >
          <Prompt.Header>
            <Prompt.Title>پرداخت را تأیید می‌کنید؟</Prompt.Title>
            <Prompt.Description>
              {`رسید سفارش ${approvalOrder?.display_id.toLocaleString("fa-IR") || ""} را با واریز حساب بانکی تطبیق دهید. پس از تأیید، سفارش پرداخت‌شده ثبت می‌شود.`}
            </Prompt.Description>
          </Prompt.Header>
          <Prompt.Footer className="flex-wrap gap-2">
            <Prompt.Cancel className="min-h-11">بازگشت</Prompt.Cancel>
            <Prompt.Action
              className="min-h-11"
              onClick={() => {
                if (approvalOrder) mutate(approvalOrder.id);
              }}
            >
              بله، پرداخت تأیید شد
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>
    </Container>
  );
};
export default BankOrders;
