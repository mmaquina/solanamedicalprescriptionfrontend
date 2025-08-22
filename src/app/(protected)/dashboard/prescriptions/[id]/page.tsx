"use client";

import { useEffect, useState } from "react";
import { PrescriptionAPI, PrescriptionPublic } from "@/lib/api";
import { useParams } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  try { return JSON.stringify(e); } catch { return "Unknown error"; }
}

export default function PrescriptionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<PrescriptionPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const wallet = useWallet();
  const { user } = useAuth();
  const { push } = useNotifications();

  const load = async () => {
    setLoading(true);
    try {
      const data = await PrescriptionAPI.get(id);
      setItem(data);
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const sign = async () => {
    if (!item) return;
    try {
      if (!wallet.connected) await wallet.connect();
      const msg = `Sign prescription ${item.id} by ${user?.full_name} (${user?.id})`;
      const signature = await wallet.signMessageBase58(msg);
      const updated = await PrescriptionAPI.sign(item.id, signature);
      setItem(updated);
      push({ type: "success", message: "Prescription signed" });
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    }
  };

  const verify = async () => {
    if (!item) return;
    try {
      const updated = await PrescriptionAPI.verify(item.id);
      setItem(updated);
      push({ type: "success", message: "Prescription verified" });
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    }
  };

  if (loading || !item) {
    return <div className="min-h-[40vh] flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Prescription {item.id}</h1>
        <div className="flex items-center gap-2">
          <span className={`badge badge-${item.status}`}>{item.status}</span>
          {item.signature && <span className="text-xs border px-2 py-1 rounded bg-gray-50">Signed</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-4 lg:col-span-2">
          <h3 className="font-semibold mb-3">Patient</h3>
          <div className="text-sm text-gray-700 space-y-1">
            <div><span className="font-medium">Name:</span> {item.patient_name}</div>
            <div><span className="font-medium">DoB:</span> {item.patient_dob}</div>
            <div><span className="font-medium">Notes:</span> {item.notes || "-"}</div>
          </div>

          <h3 className="font-semibold mt-5 mb-2">Medications</h3>
          <ul className="list-disc pl-5 text-sm text-gray-800">
            {item.medications.map((m, idx) => (
              <li key={idx}>{m.name} • {m.dosage} • {m.quantity}</li>
            ))}
          </ul>
        </div>

        <div className="card p-4 space-y-3">
          <h3 className="font-semibold">Actions</h3>
          {user?.role === "doctor" && item.status === "created" && (
            <button className="btn btn-accent w-full" onClick={sign}>Sign with Wallet</button>
          )}
          {user?.role === "pharmacist" && item.status === "signed" && (
            <button className="btn btn-primary w-full" onClick={verify}>Verify</button>
          )}

          <div className="text-xs text-gray-600">
            <div><span className="font-medium">Doctor:</span> {item.doctor_id}</div>
            <div><span className="font-medium">Created:</span> {new Date(item.created_at).toLocaleString()}</div>
            <div><span className="font-medium">Updated:</span> {new Date(item.updated_at).toLocaleString()}</div>
            <div><span className="font-medium">Signature:</span> {item.signature ? `${item.signature.slice(0, 12)}...` : "-"}</div>
            <div><span className="font-medium">Verified By:</span> {item.verified_by || "-"}</div>
            <div><span className="font-medium">Verified At:</span> {item.verified_at ? new Date(item.verified_at).toLocaleString() : "-"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
