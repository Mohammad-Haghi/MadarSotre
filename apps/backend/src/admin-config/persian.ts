import type { Plugin } from "vite" with { "resolution-mode": "import" };
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";

/** Keep the bundled dashboard in Persian, including login and profile settings. */
export function persianAdmin(): Plugin {
  const datesModule = "virtual:persian-admin-dates";
  return {
    name: "persian-admin",
    enforce: "pre",
    config(config) {
      // Vite's dependency optimizer bypasses transform hooks in development.
      const packages = ["@medusajs/dashboard", "@medusajs/ui"];
      const dependencies = packages.flatMap((name) => {
        const entry = dirname(require.resolve(name));
        const manifest = resolve(entry, name === "@medusajs/ui" ? "../../package.json" : "../package.json");
        const { dependencies } = JSON.parse(readFileSync(manifest, "utf8")) as {
          dependencies: Record<string, string>;
        };
        return Object.keys(dependencies)
          .filter((dependency) => ![...packages, "@babel/runtime", "react", "react-dom"].includes(dependency))
          .map((dependency) => `${name} > ${dependency}`);
      });
      if (config.optimizeDeps?.include) {
        config.optimizeDeps.include = config.optimizeDeps.include.filter(
          (name) => !packages.includes(name),
        );
      }
      return {
        optimizeDeps: {
          exclude: packages,
          include: dependencies,
        },
      };
    },
    resolveId(id) {
      if (id === datesModule) return `\0${datesModule}`;
    },
    load(id) {
      if (id === `\0${datesModule}`) {
        const formatter = resolve(__dirname, "shamsi.ts").replace(/\\/g, "/");
        return `export { formatShamsi as format } from ${JSON.stringify(formatter)};`;
      }
    },
    transform(source, id) {
      const file = id.replace(/\\/g, "/").split("?")[0];
      if (file.includes("/@medusajs/ui/") && file.endsWith("/utils/calendar.js")) {
        let code = source.replace(
          /return new (CalendarDate(?:Time)?)\(([^;]+)\);/g,
          "return toCalendar(new $1($2), new PersianCalendar());",
        );
        code = code.replace(
          /function updateCalendarDate(Time)?\(date, value\) \{[\s\S]*?\n\}/g,
          (_statement, time: string | undefined) =>
            `function updateCalendarDate${time || ""}(date, value) { return createCalendarDate${time || ""}(value); }`,
        );
        if (code !== source) {
          return { code: `import { toCalendar, PersianCalendar } from "@internationalized/date";\n${code}`, map: null };
        }
      }
      if (!file.includes("/@medusajs/dashboard/")) return;

      let code = source;
      // Change only browser display imports. Date arithmetic keeps using date-fns.
      code = code.replace(
        /import\s*\{([^}]+)\}\s*from\s*["']date-fns["'];?/g,
        (statement, bindings: string) => {
          const names = bindings.split(",").map((name) => name.trim()).filter(Boolean);
          const dateFormat = names.find((name) => /^format(?:\s+as\s+\w+)?$/.test(name));
          if (!dateFormat) return statement;
          const rest = names.filter((name) => name !== dateFormat);
          return `${rest.length ? `import { ${rest.join(", ")} } from "date-fns";` : ""}\nimport { ${dateFormat} } from "${datesModule}";`;
        },
      );
      code = code.replace(/locale: formatLocaleCode\(locale\)/g, 'locale: "fa-IR-u-ca-persian"');
      code = code.replace(/\.toLocaleDateString\("en-GB",/g, '.toLocaleDateString("fa-IR-u-ca-persian",');
      code = code.replace(/\.toLocaleDateString\(\)/g, '.toLocaleDateString("fa-IR-u-ca-persian")');
      // Medusa bundles these modules into named chunks in published packages.
      if (code.includes("supportedLngs: Object.keys(resources)")) {
        code = code.replace(
          "supportedLngs: Object.keys(resources)",
          'lng: "fa", fallbackLng: "fa", supportedLngs: ["fa"]',
        );
      }
      if (/\b(?:var|const) languages(?:\s*:\s*Language\[\])? = \[/.test(code)) {
        code = code.replace(
          /(\b(?:var|const) languages(?:\s*:\s*Language\[\])? = \[[\s\S]*?\n\])/,
          '$1.filter((language) => language.code === "fa")',
        );
      }
      const notifications = resolve(__dirname, "../admin/lib/notifications.ts").replace(/\\/g, "/");
      const boundary = resolve(__dirname, "../admin/components/admin-error-boundary/index.tsx").replace(/\\/g, "/");
      // Keep API failures in shared Persian notifications across native pages.
      const withToasts = code.replace(/\btoast\d*\.error\(/g, "__notifyAdminError(");
      if (withToasts !== code) {
        code = `import { notifyAdminError as __notifyAdminError } from ${JSON.stringify(notifications)};\n${withToasts}`;
      }
      const withLoginToasts = code.replace(
        /\bform\d*\.setError\("(?:email|root\.serverError)",\s*\{\s*type:\s*"manual",\s*message:\s*error\.message,?\s*\}\)/g,
        "__notifyLoginError(error)",
      );
      if (withLoginToasts !== code) {
        const settledLogin = withLoginToasts.replace(
          /await mutateAsync\(\s*\{\s*email,\s*password,?\s*\},/g,
          "await __settleAdminLogin(mutateAsync, { email, password },",
        );
        code = `import { notifyLoginError as __notifyLoginError, settleLoginRequest as __settleAdminLogin } from ${JSON.stringify(notifications)};\n${settledLogin}`;
      }
      const withBoundary = code.replace(
        /(?:var|const) ErrorBoundary = \(\) => \{[\s\S]*?\n\};?/,
        "var ErrorBoundary = __PersianAdminErrorBoundary;",
      );
      if (withBoundary !== code) {
        code = `import { AdminErrorBoundary as __PersianAdminErrorBoundary } from ${JSON.stringify(boundary)};\n${withBoundary}`;
      }
      return code === source ? undefined : { code, map: null };
    },
  };
}
