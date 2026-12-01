"use client";

import { useSyncExternalStore } from "react";

import type { AuthResponse, AuthUser } from "@niugh-internal/todo-api-client";

import { setApiAccessToken } from "@/lib/api";
import {
  AUTH_SESSION_EVENT,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY
} from "./consts";

type AuthSessionSnapshot = {
  token: string | null;
  user: AuthUser | null;
  isReady: boolean;
};

const SERVER_SNAPSHOT: AuthSessionSnapshot = {
  token: null,
  user: null,
  isReady: false
};

const EMPTY_CLIENT_SNAPSHOT: AuthSessionSnapshot = {
  token: null,
  user: null,
  isReady: true
};

let cachedToken: string | null = null;
let cachedUserRaw: string | null = null;
let cachedClientSnapshot: AuthSessionSnapshot = EMPTY_CLIENT_SNAPSHOT;

function getServerSnapshot(): AuthSessionSnapshot {
  return SERVER_SNAPSHOT;
}

// useSyncExternalStore needs the same object back while nothing changed,
// otherwise React re-renders forever. Hence the cache.
function getClientSnapshot(): AuthSessionSnapshot {
  const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  const storedUser = window.localStorage.getItem(USER_STORAGE_KEY);

  if (storedToken === cachedToken && storedUser === cachedUserRaw) {
    return cachedClientSnapshot;
  }

  cachedToken = storedToken;
  cachedUserRaw = storedUser;

  if (!storedToken || !storedUser) {
    cachedClientSnapshot = EMPTY_CLIENT_SNAPSHOT;
    return cachedClientSnapshot;
  }

  try {
    cachedClientSnapshot = {
      token: storedToken,
      user: JSON.parse(storedUser) as AuthUser,
      isReady: true
    };
  } catch {
    cachedClientSnapshot = EMPTY_CLIENT_SNAPSHOT;
  }

  return cachedClientSnapshot;
}

function subscribe(onStoreChange: () => void) {
  const handleChange = () => onStoreChange();

  window.addEventListener(AUTH_SESSION_EVENT, handleChange);
  // "storage" fires when another tab logs in or out.
  window.addEventListener("storage", handleChange);

  return () => {
    window.removeEventListener(AUTH_SESSION_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}

function notifySessionChange() {
  window.dispatchEvent(new Event(AUTH_SESSION_EVENT));
}

export function useAuthSession() {
  const session = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const saveSession = (response: AuthResponse) => {
    setApiAccessToken(response.token);
    window.localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
    window.localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify(response.user)
    );
    notifySessionChange();
  };

  const clearSession = () => {
    setApiAccessToken(null);
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    notifySessionChange();
  };

  return {
    ...session,
    saveSession,
    clearSession
  };
}
