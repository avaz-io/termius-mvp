"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, Loader2, LockKeyhole, TriangleAlert } from "lucide-react";
import { login, type LoginState } from "@/app/admin/actions";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: LoginState = { error: null };

export function LoginForm() {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <section className="page-container flex min-h-[calc(100svh-12rem)] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-border/70 bg-card p-7 shadow-lift sm:p-9">
          <span className="grid size-12 place-items-center rounded-2xl bg-orange/12 text-orange">
            <LockKeyhole className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-heading">{t("login.title")}</h1>
          <p className="mt-2 text-muted-foreground">{t("login.body")}</p>

          <form action={formAction} className="mt-7 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="passcode" className="font-semibold text-heading">
                {t("login.passcode")}
              </Label>
              <Input
                id="passcode"
                name="passcode"
                type="password"
                autoComplete="current-password"
                required
                maxLength={200}
                aria-invalid={state.error ? true : undefined}
                aria-describedby={state.error ? "passcode-error" : undefined}
                className="h-14 rounded-xl px-4 text-lg md:text-lg"
              />
            </div>

            {state.error && (
              <p id="passcode-error" role="alert" className="flex items-start gap-2 text-sm font-medium text-danger">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {t(state.error === "wrong" ? "login.wrong" : "login.notConfigured")}
              </p>
            )}

            <Button type="submit" variant="cta" size="xl" disabled={pending} className="h-14 w-full text-lg">
              {pending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  {t("login.checking")}
                </>
              ) : (
                t("login.submit")
              )}
            </Button>
          </form>
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-heading"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("login.back")}
        </Link>
      </div>
    </section>
  );
}
