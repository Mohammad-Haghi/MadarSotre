import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type {
  AdminCustomer,
  DetailWidgetProps,
} from "@medusajs/framework/types";
import {
  Button,
  Container,
  Heading,
  Input,
  Label,
  Text,
  toast,
} from "@medusajs/ui";
import { useEffect, useState } from "react";
import { sdk } from "../lib/client";
import { notifyAdminError } from "../lib/notifications";

const CustomerCredentials = ({ data }: DetailWidgetProps<AdminCustomer>) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const endpoint = `/admin/customers/${data.id}/credentials`;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPassword("");
    setLoadFailed(false);
    sdk.client
      .fetch<{ username: string }>(endpoint, { signal: controller.signal })
      .then((result) => {
        setUsername(result.username);
        setLoading(false);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          notifyAdminError(error);
          setLoadFailed(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [endpoint, loadAttempt]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await sdk.client.fetch<{ username: string }>(endpoint, {
        method: "POST",
        body: { username, ...(password ? { password } : {}) },
      });
      setUsername(result.username);
      setPassword("");
      toast.success("اطلاعات ورود ذخیره شد.", { position: "top-center" });
    } catch (error) {
      notifyAdminError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container className="p-6" dir="rtl">
      <Heading level="h2">اطلاعات ورود مشتری</Heading>
      <Text className="mt-2">
        نام کاربری و گذرواژه را تعیین کنید و در اختیار مشتری قرار دهید. برای حفظ
        گذرواژه فعلی، کادر گذرواژه را خالی بگذارید.
      </Text>
      <form onSubmit={save} className="mt-4 flex max-w-md flex-col gap-3">
        <Label htmlFor="customer-username">نام کاربری</Label>
        <Input
          id="customer-username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="off"
          minLength={3}
          maxLength={64}
          required
          disabled={loading || saving}
        />
        <Label htmlFor="customer-password">گذرواژه جدید</Label>
        <Input
          id="customer-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          maxLength={256}
          disabled={loading || saving}
        />
        <Button
          type="submit"
          disabled={loading || saving || loadFailed}
          isLoading={saving}
        >
          ذخیره اطلاعات ورود
        </Button>
        {loadFailed && (
          <Button
            type="button"
            variant="secondary"
            size="small"
            onClick={() => setLoadAttempt((value) => value + 1)}
          >
            دریافت دوباره اطلاعات
          </Button>
        )}
      </form>
    </Container>
  );
};

export default CustomerCredentials;

export const config = defineWidgetConfig({ zone: "customer.details.after" });
