import { toast } from "@medusajs/ui";
import { useEffect } from "react";
import { getAdminErrorMessage } from "./error-message";

export function notifyAdminError(
  error: unknown,
  options?: Parameters<typeof toast.error>[1],
) {
  const message = getAdminErrorMessage(error);
  const expired = message === "نشست شما پایان یافته است. دوباره وارد شوید.";
  return toast.error(message, {
    ...options,
    description: options?.description
      ? getAdminErrorMessage(options.description)
      : undefined,
    id: `admin-error-${message}`,
    position: "top-center",
    duration: 6500,
    action: expired
      ? {
          label: "ورود دوباره",
          altText: "باز کردن صفحه ورود",
          onClick: () => window.location.assign("/app/login"),
        }
      : options?.action,
  });
}

export function notifyLoginError(error: unknown) {
  return notifyAdminError(getAdminErrorMessage(error, true));
}

// The login mutation reports its failure through its onError callback.
export async function settleLoginRequest<TArgs extends unknown[], TResult>(
  request: (...args: TArgs) => Promise<TResult>,
  ...args: TArgs
): Promise<TResult | undefined> {
  try {
    return await request(...args);
  } catch {
    return undefined;
  }
}

export function useAdminErrorToast(error: unknown) {
  useEffect(() => {
    if (error) notifyAdminError(error);
  }, [error]);
}
