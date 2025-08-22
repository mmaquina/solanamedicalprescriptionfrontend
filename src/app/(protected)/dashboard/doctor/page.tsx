"use client";

import PrescriptionForm from "@/components/PrescriptionForm";
import PrescriptionList from "@/components/PrescriptionList";

export default function DoctorDashboard() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-semibold mb-3">Create New Prescription</h2>
        <PrescriptionForm />
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-3">Your Prescriptions</h2>
        <PrescriptionList role="doctor" />
      </section>
    </div>
  );
}
