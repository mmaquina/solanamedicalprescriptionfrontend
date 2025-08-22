"use client";

import { useNotifications } from "@/context/NotificationContext";
import { useEffect, useState } from "react";

export default function NotificationToaster() {
  const { notifications, remove } = useNotifications();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;
  return (
    <div className="fixed right-4 bottom-4 z-50 space-y-2 w-[min(360px,calc(100vw-2rem))]">
      {notifications.map(n => (
        <div key={n.id} className={`card p-3 border-l-4 ${toneCls(n.type)}`}>
          <div className="flex justify-between items-start gap-3">
            <div className="text-sm">{n.message}</div>
            <button className="text-xs text-gray-500 hover:text-gray-800" onClick={() => remove(n.id)}>Dismiss</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function toneCls(t: string) {
  switch (t) {
    case "success": return "border-emerald-500";
    case "warning": return "border-amber-500";
    case "error": return "border-red-500";
    default: return "border-blue-500";
  }
}
