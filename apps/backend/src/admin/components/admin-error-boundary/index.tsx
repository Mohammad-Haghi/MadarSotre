import { Button, Prompt } from "@medusajs/ui";
import { useEffect } from "react";
import { useLocation, useNavigate, useRouteError } from "react-router-dom";
import { getAdminErrorMessage } from "../../lib/error-message";
import { notifyAdminError } from "../../lib/notifications";

export const AdminErrorBoundary = () => {
  const error = useRouteError();
  const navigate = useNavigate();
  const location = useLocation();
  const unauthorized = Boolean(
    error &&
    typeof error === "object" &&
    "status" in error &&
    error.status === 401,
  );

  useEffect(() => {
    if (unauthorized) {
      notifyAdminError(error);
      navigate("/login", { replace: true, state: { from: location } });
    }
  }, [unauthorized, error, navigate, location]);

  if (unauthorized) return null;

  return (
    <Prompt open variant="confirmation">
      <Prompt.Content
        dir="rtl"
        className="max-w-[calc(100vw-2rem)] sm:max-w-md"
      >
        <Prompt.Header>
          <Prompt.Title>نمایش صفحه انجام نشد</Prompt.Title>
          <Prompt.Description>{getAdminErrorMessage(error)}</Prompt.Description>
        </Prompt.Header>
        <Prompt.Footer className="flex-wrap gap-2">
          <Button
            size="small"
            variant="secondary"
            className="min-h-11"
            onClick={() => navigate("/orders")}
          >
            بازگشت به سفارش‌ها
          </Button>
          <Button
            size="small"
            className="min-h-11"
            onClick={() => window.location.reload()}
          >
            تلاش دوباره
          </Button>
        </Prompt.Footer>
      </Prompt.Content>
    </Prompt>
  );
};
