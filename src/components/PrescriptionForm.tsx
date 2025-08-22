"use client";

import { useState } from "react";
import { MedicationItem, PrescriptionAPI, PrescriptionCreate, PrescriptionPublic } from "@/lib/api";
import { useNotifications } from "@/context/NotificationContext";

type Props = {
  onCreated?: (p: PrescriptionPublic) => void;
};

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  try { return JSON.stringify(e); } catch { return "Unknown error"; }
}

export default function PrescriptionForm({ onCreated }: Props) {
  const { push } = useNotifications();
  const [form, setForm] = useState<PrescriptionCreate>({
    patient_name: "",
    patient_dob: "",
    notes: "",
    medications: [{ name: "", dosage: "", quantity: "" }],
  });
  const [loading, setLoading] = useState(false);

  const updateMed = (idx: number, field: keyof MedicationItem, value: string) => {
    setForm(f => {
      const meds = f.medications.slice();
      meds[idx] = { ...meds[idx], [field]: value };
      return { ...f, medications: meds };
    });
  };

  const addMed = () => setForm(f => ({ ...f, medications: [...f.medications, { name: "", dosage: "", quantity: "" }] }));
  const removeMed = (idx: number) => setForm(f => ({ ...f, medications: f.medications.filter((_, i) => i !== idx) }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // minimal validation
    if (!form.patient_name || !form.patient_dob || form.medications.length === 0) {
      push({ type: "warning", message: "Please complete required fields" });
      return;
    }
    setLoading(true);
    try {
      const created = await PrescriptionAPI.create(form);
      push({ type: "success", message: "Prescription created" });
      onCreated?.(created);
      // reset
      setForm({
        patient_name: "",
        patient_dob: "",
        notes: "",
        medications: [{ name: "", dosage: "", quantity: "" }],
      });
    } catch (e: unknown) {
      push({ type: "error", message: getErrorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Patient Name</label>
          <input className="input" value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} placeholder="John Doe" required />
        </div>
        <div>
          <label className="label">Patient DoB</label>
          <input className="input" value={form.patient_dob} onChange={(e) => setForm({ ...form, patient_dob: e.target.value })} placeholder="YYYY-MM-DD" required />
        </div>
      </div>

      <div>
        <label className="label">Medications</label>
        <div className="space-y-3">
          {form.medications.map((m, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input className="input md:col-span-5" placeholder="Name" value={m.name} onChange={(e) => updateMed(idx, "name", e.target.value)} required />
              <input className="input md:col-span-3" placeholder="Dosage" value={m.dosage} onChange={(e) => updateMed(idx, "dosage", e.target.value)} required />
              <input className="input md:col-span-3" placeholder="Quantity" value={m.quantity} onChange={(e) => updateMed(idx, "quantity", e.target.value)} required />
              <div className="md:col-span-1 flex items-center">
                {form.medications.length > 1 && (
                  <button type="button" onClick={() => removeMed(idx)} className="text-sm text-red-600 hover:underline">Remove</button>
                )}
              </div>
            </div>
          ))}
          <button type="button" onClick={addMed} className="btn btn-secondary">Add Medication</button>
        </div>
      </div>

      <div>
        <label className="label">Notes</label>
        <textarea className="input min-h-24" value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes" />
      </div>

      <div className="flex gap-3">
        <button disabled={loading} className="btn btn-primary" type="submit">{loading ? "Creating..." : "Create Prescription"}</button>
      </div>
    </form>
  );
}
