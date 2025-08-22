"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  return (
    <aside className="hidden md:block w-[var(--sidebar-width)] shrink-0 h-screen sticky top-0 border-r border-gray-200 bg-white">
      <nav className="p-4 space-y-1">
        <Link className={linkCls(isActive("/dashboard"))} href="/dashboard">Overview</Link>
        {user?.role === "doctor" && (
          <>
            <Link className={linkCls(isActive("/dashboard/doctor"))} href="/dashboard/doctor">Doctor Panel</Link>
          </>
        )}
        {user?.role === "pharmacist" && (
          <>
            <Link className={linkCls(isActive("/dashboard/pharmacist"))} href="/dashboard/pharmacist">Pharmacist Panel</Link>
          </>
        )}
      </nav>
    </aside>
  );
}

function linkCls(active: boolean) {
  return [
    "block rounded-md px-3 py-2 text-sm",
    active ? "bg-[color:var(--color-background)] text-[color:var(--color-primary)] border border-gray-200" : "text-gray-700 hover:bg-gray-50",
  ].join(" ");
}
