"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useWallet } from "@/context/WalletContext";
import { useNotifications } from "@/context/NotificationContext";

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  try { return JSON.stringify(e); } catch { return "Wallet error"; }
}

export default function Topbar() {
  const { user, logout } = useAuth();
  const wallet = useWallet();
  const { push } = useNotifications();

  const connectWallet = async () => {
    try {
      if (wallet.connected) {
        await wallet.disconnect();
        push({ type: "info", message: "Wallet disconnected" });
      } else {
        await wallet.connect();
        push({ type: "success", message: "Wallet connected" });
      }
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
      <div className="h-14 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[color:var(--color-primary)] text-white font-bold">Rx</span>
          <Link href="/dashboard" className="text-base font-semibold text-slate-800">MedChain</Link>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-accent" onClick={connectWallet}>
            {wallet.connected ? truncate(wallet.address) : "Connect Wallet"}
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-sm text-gray-600">{user?.full_name}</span>
            <span className="text-xs px-2 py-1 rounded bg-gray-100 border">{user?.role}</span>
          </div>
          <button className="btn btn-secondary" onClick={logout}>Logout</button>
        </div>
      </div>
    </header>
  );
}

function truncate(addr: string | null): string {
  if (!addr) return "";
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}
