"use client";

import PrescriptionList from "@/components/PrescriptionList";

export default function PharmacistDashboard() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-semibold mb-3">Verification Queue</h2>
        <PrescriptionList role="pharmacist" />
      </section>
    </div>
  );
}
