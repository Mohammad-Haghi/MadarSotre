import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { persianAdmin } from "../persian";

test("adapts the installed native login and route error boundary", () => {
  const directory = dirname(require.resolve("@medusajs/dashboard"));
  const transform = persianAdmin().transform as unknown as (
    source: string,
    id: string,
  ) => { code: string } | undefined;
  const files = readdirSync(directory).filter((file) => file.endsWith(".mjs"));
  let login = false;
  let boundary = false;
  for (const file of files) {
    const path = join(directory, file);
    const source = readFileSync(path, "utf8");
    if (
      !source.includes("// src/routes/login/components/email-pass-login.tsx") &&
      !source.includes(
        "// src/components/utilities/error-boundary/error-boundary.tsx",
      )
    )
      continue;
    const result = transform(source, path)?.code || source;
    if (
      source.includes("// src/routes/login/components/email-pass-login.tsx")
    ) {
      expect(result).toContain("__notifyLoginError(error)");
      expect(result).toContain("await __settleAdminLogin(mutateAsync,");
      expect(result).not.toMatch(
        /form\.setError\("(?:email|root.serverError)"/,
      );
      login = true;
    }
    if (
      source.includes(
        "// src/components/utilities/error-boundary/error-boundary.tsx",
      )
    ) {
      expect(result).toContain(
        "var ErrorBoundary = __PersianAdminErrorBoundary;",
      );
      expect(result).not.toContain("Error Details (Development Mode)");
      expect(result).toContain("errorElement:");
      boundary = true;
    }
  }
  expect({ login, boundary }).toEqual({ login: true, boundary: true });
});
