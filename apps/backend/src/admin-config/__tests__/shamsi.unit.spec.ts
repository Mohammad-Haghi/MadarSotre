import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, sep } from "node:path";
import { runInNewContext } from "node:vm";
import { transpileModule, ModuleKind } from "typescript";
import { formatShamsi } from "../shamsi";
import { persianAdmin } from "../persian";

describe("Shamsi display dates", () => {
  test("changes the displayed year at Nowruz without changing the timestamp", () => {
    const before = new Date("2026-03-20T12:00:00Z");
    const after = new Date("2026-03-21T12:00:00Z");
    const timestamp = after.toISOString();
    expect(formatShamsi(before)).toContain("۱۴۰۴");
    expect(formatShamsi(after)).toContain("۱۴۰۵");
    expect(formatShamsi(after)).toContain("فروردین");
    expect(after.toISOString()).toBe(timestamp);
  });
  test("keeps time when requested and handles invalid dates", () => {
    expect(
      formatShamsi("2026-11-06T12:34:56Z", "dd MMM yyyy HH:mm:ss")
    ).toContain("۵۶");
    expect(formatShamsi("invalid")).toBe("");
  });
  test("redirects only dashboard date format imports and calendar presentation", () => {
    const transform = persianAdmin().transform as unknown as (
      source: string,
      id: string
    ) => { code: string } | undefined;
    const source =
      'import { format as format2, subDays } from "date-fns"; const view = { locale: formatLocaleCode(locale) };';
    const result = transform(
      source,
      "/node_modules/@medusajs/dashboard/dist/order.mjs"
    );
    expect(result?.code).toContain(
      'import { format as format2 } from "virtual:persian-admin-dates"'
    );
    expect(result?.code).toContain('import { subDays } from "date-fns"');
    expect(result?.code).toContain('locale: "fa-IR-u-ca-persian"');
    expect(transform(source, "/src/api/orders.ts")).toBeUndefined();
  });
});


test("date picker conversions preserve timestamps across calendar changes", () => {
  const file = join(dirname(require.resolve("@medusajs/ui")), "utils", "calendar.js").replace(`${sep}cjs${sep}`, `${sep}esm${sep}`);
  const transform = persianAdmin().transform as unknown as (source: string, id: string) => { code: string };
  const source = transform(readFileSync(file, "utf8"), file).code;
  const compiled = transpileModule(source, { compilerOptions: { module: ModuleKind.CommonJS } }).outputText;
  const exports: Record<string, (date: Date, granularity?: string) => { calendar: { identifier: string }; toDate: (zone: string) => Date }> = {};
  runInNewContext(compiled, { exports, require: createRequire(file) });
  const date = new Date("2026-03-21T12:34:56Z");
  const value = exports.createCalendarDateFromDate(date, "second");
  expect(value.calendar.identifier).toBe("persian");
  expect(value.toDate(Intl.DateTimeFormat().resolvedOptions().timeZone).getTime()).toBe(date.getTime());
});
