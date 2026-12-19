import { getAdminErrorMessage } from "../error-message";

describe("Admin error messages", () => {
  test("distinguishes expired sessions from incorrect login credentials", () => {
    const error = { status: 401, message: "Unauthorized" };
    expect(getAdminErrorMessage(error)).toBe(
      "نشست شما پایان یافته است. دوباره وارد شوید.",
    );
    expect(getAdminErrorMessage(error, true)).toBe(
      "ایمیل یا گذرواژه نادرست است.",
    );
  });

  test.each([
    [{ status: 403, message: "Forbidden" }, "اجازه"],
    [new TypeError("Failed to fetch"), "ارتباط"],
    [{ status: 500, message: "SQL connection error: password=secret" }, "سرور"],
    [{ status: 400, message: "Invalid field" }, "معتبر نیست"],
    [{ status: 429, message: "Too many requests" }, "صبر"],
    [new Error("Unhandled internal exception"), "دوباره تلاش"],
  ])("uses Persian messages without leaking raw errors", (error, expected) => {
    const message = getAdminErrorMessage(error);
    expect(message).toContain(expected);
    expect(message).not.toMatch(/[a-z]/i);
  });

  test("preserves actionable Persian validation messages", () => {
    expect(
      getAdminErrorMessage({ status: 400, message: "نام کاربری تکراری است." }),
    ).toBe("نام کاربری تکراری است.");
  });
});
