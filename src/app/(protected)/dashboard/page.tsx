"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardHome() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    if (user.role === "doctor") router.replace("/dashboard/doctor");
    else router.replace("/dashboard/pharmacist");
  }, [user, router]);

  return <div className="min-h-[40vh] flex items-center justify-center">Redirecting...</div>;
}
