"use client"

import { login } from "@lib/data/customer"
import ErrorMessage from "@modules/checkout/components/error-message"
import Input from "@modules/common/components/input"
import { StarOrnament } from "@modules/common/components/ornaments"
import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { useTranslations } from "next-intl"

const SignInButton = ({ label }: { label: string }) => {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-8 py-3.5 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft disabled:cursor-not-allowed disabled:opacity-60"
      data-testid="sign-in-button"
    >
      {pending ? "…" : label}
    </button>
  )
}

const Login = () => {
  const t = useTranslations("Login")
  const [message, formAction] = useActionState(login, null)

  return (
    <div
      className="mx-auto w-full max-w-md rounded-[1.75rem] border border-store-gold/45 bg-[#fffdf7] p-6 shadow-[0_24px_50px_-34px_rgba(7,62,54,0.45)] small:p-9"
      data-testid="login-page"
    >
      <div className="flex flex-col items-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-store-emerald text-store-gold-light">
          <StarOrnament className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-ui-fg-base">
          {t("heading")}
        </h1>
        <p className="mt-2 text-center text-sm leading-7 text-ui-fg-subtle">
          {t("description")}
        </p>
      </div>
      <form className="mt-6 w-full" action={formAction}>
        <div className="flex w-full flex-col gap-y-2">
          <Input
            label={t("username")}
            name="username"
            type="text"
            title={t("usernameTitle")}
            autoComplete="username"
            required
            data-testid="username-input"
          />
          <Input
            label={t("password")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage error={message} data-testid="login-error-message" />
        <div className="mt-6">
          <SignInButton label={t("signIn")} />
        </div>
      </form>
      <p className="mt-5 text-center text-xs leading-6 text-ui-fg-subtle">
        {t("contactAdmin")}
      </p>
    </div>
  )
}

export default Login
