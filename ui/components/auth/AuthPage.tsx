"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuthSession } from "@/lib/useAuthSession";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { useLogin, useSignup } from "@/lib/hooks/useAuth";

type AuthMode = "login" | "register";

type AuthPageProps = {
  mode: AuthMode;
};

const contentByMode = {
  register: {
    eyebrow: "Start here",
    title: "Create your Todo Hub account",
    description:
      "Create a personal workspace for tasks, priorities, and deadlines.",
    submitLabel: "Create account",
    alternateLabel: "Already have an account?",
    alternateHref: "/login",
    alternateCta: "Log in"
  },
  login: {
    eyebrow: "Welcome back",
    title: "Log in to your workspace",
    description:
      "Pick up where you left off and keep your projects moving forward.",
    submitLabel: "Log in",
    alternateLabel: "Need an account?",
    alternateHref: "/signup",
    alternateCta: "Sign up"
  }
} as const;

export function AuthPage({ mode }: AuthPageProps) {
  const router = useRouter();
  const { token, isReady, saveSession } = useAuthSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    trigger: triggerSignup,
    isMutating: signupLoading,
    error: signupErrorMessage
  } = useSignup();
  const {
    trigger: triggerLogin,
    isMutating: loginLoading,
    error: loginErrorMessage
  } = useLogin();

  const content = useMemo(() => contentByMode[mode], [mode]);

  useEffect(() => {
    if (isReady && token) {
      router.replace("/todos");
    }
  }, [isReady, router, token]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage(null);

    try {
      const response =
        mode === "register"
          ? await triggerSignup({ authCredentials: { email, password } })
          : await triggerLogin({ authCredentials: { email, password } });

      saveSession(response);
      setPassword("");
      setSuccessMessage(
        mode === "register"
          ? "Account created successfully."
          : "Logged in successfully."
      );

      router.replace("/todos");
    } catch (error) {
      console.log("Auth error:", error);
    }
  };

  const loading = useMemo(
    () => signupLoading || loginLoading,
    [signupLoading, loginLoading]
  );

  const errorMessage = useMemo(() => {
    const error = mode === "register" ? signupErrorMessage : loginErrorMessage;

    if (!error) {
      return null;
    }

    return error instanceof Error
      ? error.message
      : "Something went wrong. Please try again.";
  }, [mode, signupErrorMessage, loginErrorMessage]);

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-8 px-4 py-8 sm:px-6 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="rounded-3xl bg-linear-to-r from-zinc-900 to-zinc-700 p-6 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.2em] text-zinc-300">
            {content.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            {content.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-zinc-200 sm:text-base">
            {content.description}
          </p>

          <div className="mt-6 rounded-2xl bg-white/10 p-4 text-sm text-zinc-100 backdrop-blur">
            <p>• Create and track tasks with priorities and due dates.</p>
            <p>• Filter completed work and search instantly.</p>
            <p>• Keep each account isolated with secure auth.</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link
              href="/signup"
              className="rounded-full border border-white/20 px-4 py-2 hover:bg-white/10"
            >
              Sign up
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/20 px-4 py-2 hover:bg-white/10"
            >
              Log in
            </Link>
            <Link
              href="/"
              className="rounded-full border border-white/20 px-4 py-2 hover:bg-white/10"
            >
              Home
            </Link>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm dark:bg-zinc-900">
          <div className="flex gap-2 rounded-full bg-zinc-100 p-1 dark:bg-zinc-800">
            <Link
              href="/signup"
              className={`flex-1 rounded-full px-4 py-2 text-center text-sm font-medium ${
                mode === "register"
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "text-zinc-600 dark:text-zinc-300"
              }`}
            >
              Register
            </Link>
            <Link
              href="/login"
              className={`flex-1 rounded-full px-4 py-2 text-center text-sm font-medium ${
                mode === "login"
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "text-zinc-600 dark:text-zinc-300"
              }`}
            >
              Login
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {errorMessage ? (
              <AlertBanner tone="error" message={errorMessage} />
            ) : null}

            {successMessage ? (
              <AlertBanner tone="success" message={successMessage} />
            ) : null}

            <label className="block text-sm">
              <span className="mb-1 block font-medium">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-zinc-200 px-3 py-2 outline-none transition focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="you@example.com"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium">Password</span>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-zinc-200 px-3 py-2 outline-none transition focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950"
                placeholder="At least 6 characters"
              />
            </label>

            <button
              type="submit"
              disabled={loading || !isReady}
              className="w-full rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-900"
            >
              {loading ? "Please wait..." : content.submitLabel}
            </button>
          </form>

          <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
            {content.alternateLabel}{" "}
            <Link
              href={content.alternateHref}
              className="font-semibold text-zinc-900 underline dark:text-white"
            >
              {content.alternateCta}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
