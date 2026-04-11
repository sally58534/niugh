"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { TodoDashboard } from "@/components/todos/TodoDashboard";
import { useAuthSession } from "@/lib/useAuthSession";

function LoadingState({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 px-4 text-sm text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
      {message}
    </div>
  );
}

export default function TodoApp() {
  const router = useRouter();
  const { token, user, isReady, clearSession } = useAuthSession();

  useEffect(() => {
    if (isReady && (!token || !user)) {
      router.replace("/login");
    }
  }, [isReady, router, token, user]);

  if (!isReady) {
    return <LoadingState message="Loading your workspace..." />;
  }

  if (!token || !user) {
    return <LoadingState message="Redirecting to login..." />;
  }

  return (
    <TodoDashboard
      user={user}
      onLogout={() => {
        clearSession();
        router.replace("/login");
      }}
    />
  );
}
