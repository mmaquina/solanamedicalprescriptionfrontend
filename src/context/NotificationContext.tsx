"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { apiFetch, getWebSocketUrl } from "@/lib/api";

export type NotificationItem = {
  id: string;
  type: "info" | "success" | "warning" | "error";
  message: string;
  ts: number;
};

type NotificationState = {
  notifications: NotificationItem[];
  push: (n: Omit<NotificationItem, "id" | "ts">) => void;
  remove: (id: string) => void;
};

const NotificationContext = createContext<NotificationState | undefined>(undefined);

// PUBLIC_INTERFACE
export function useNotifications(): NotificationState {
  /** Access notifications queue. */
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}

// PUBLIC_INTERFACE
export function NotificationProvider({ children }: { children: React.ReactNode }) {
  /** Manages WS connection to backend notifications and fallback polling. */
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const remove = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const push = useCallback((n: Omit<NotificationItem, "id" | "ts">) => {
    const item: NotificationItem = { ...n, id: Math.random().toString(36).slice(2), ts: Date.now() };
    setNotifications((prev) => [item, ...prev].slice(0, 10));
    // auto remove after delay
    setTimeout(() => remove(item.id), 5000);
  }, [remove]);

  // Connect to WS if available. Path is assumed to be /ws/notifications; falls back to polling /notifications/ping
  useEffect(() => {
    let mounted = true;
    try {
      const url = getWebSocketUrl("/ws/notifications");
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        push({ type: "info", message: "Notifications connected" });
      };
      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          push({ type: "info", message: data?.message || "New notification" });
        } catch {
          push({ type: "info", message: String(ev.data) });
        }
      };
      ws.onerror = () => {
        // fallback to polling
        setupPolling();
      };
      ws.onclose = () => {
        if (mounted) setupPolling();
      };
    } catch {
      setupPolling();
    }
    return () => {
      mounted = false;
      if (wsRef.current) wsRef.current.close();
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // effect depends on push
  }, [push]);

  const setupPolling = () => {
    if (pollRef.current) return;
    pollRef.current = setInterval(async () => {
      try {
        await apiFetch("/notifications/ping");
      } catch {
        // ignore
      }
    }, 15000);
  };

  const value = useMemo<NotificationState>(() => ({ notifications, push, remove }), [notifications, push, remove]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
