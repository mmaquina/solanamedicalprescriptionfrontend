"use client";

import { useEffect, useState } from "react";
import { PrescriptionAPI, PrescriptionPublic } from "@/lib/api";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useWallet } from "@/context/WalletContext";
import { useNotifications } from "@/context/NotificationContext";

type Props = {
  role: "doctor" | "pharmacist";
};

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  try { return JSON.stringify(e); } catch { return "Unknown error"; }
}

export default function PrescriptionList({ role }: Props) {
  const [items, setItems] = useState<PrescriptionPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const wallet = useWallet();
  const { push } = useNotifications();
  const { user } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const list = await PrescriptionAPI.list();
      setItems(list);
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signPrescription = async (p: PrescriptionPublic) => {
    try {
      if (!wallet.connected) await wallet.connect();
      const msg = `Sign prescription ${p.id} by ${user?.full_name} (${user?.id})`;
      const signature = await wallet.signMessageBase58(msg);
      const updated = await PrescriptionAPI.sign(p.id, signature);
      setItems(prev => prev.map(i => i.id === p.id ? updated : i));
      push({ type: "success", message: "Prescription signed" });
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    }
  };

  const verifyPrescription = async (p: PrescriptionPublic) => {
    try {
      const updated = await PrescriptionAPI.verify(p.id);
      setItems(prev => prev.map(i => i.id === p.id ? updated : i));
      push({ type: "success", message: "Prescription verified" });
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    }
  };

  return (
    <div className="card p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold">Prescriptions</h3>
        <button className="btn btn-secondary" onClick={load}>{loading ? "Loading..." : "Refresh"}</button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-gray-600">
              <th className="p-2">ID</th>
              <th className="p-2">Patient</th>
              <th className="p-2">Medications</th>
              <th className="p-2">Status</th>
              <th className="p-2">Created</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">
                  <Link className="text-[color:var(--color-primary)] hover:underline" href={`/dashboard/prescriptions/${p.id}`}>{p.id.slice(0, 6)}...</Link>
                </td>
                <td className="p-2">{p.patient_name}</td>
                <td className="p-2">{p.medications.map(m => m.name).join(", ")}</td>
                <td className="p-2">
                  <span className={`badge badge-${p.status}`}>{p.status}</span>
                </td>
                <td className="p-2">{new Date(p.created_at).toLocaleString()}</td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-2">
                    {role === "doctor" && p.status === "created" && (
                      <button className="btn btn-accent text-xs" onClick={() => signPrescription(p)}>Sign</button>
                    )}
                    {role === "pharmacist" && p.status === "signed" && (
                      <button className="btn btn-primary text-xs" onClick={() => verifyPrescription(p)}>Verify</button>
                    )}
                    <Link className="btn text-xs border border-gray-200" href={`/dashboard/prescriptions/${p.id}`}>View</Link>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && !loading && (
              <tr>
                <td className="p-3 text-gray-500" colSpan={6}>No prescriptions yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
