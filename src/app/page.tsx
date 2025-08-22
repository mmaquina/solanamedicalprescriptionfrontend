import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--color-background)" }}>
      <div className="w-full max-w-2xl text-center space-y-4">
        <h1 className="text-4xl font-semibold text-slate-800">MedChain</h1>
        <p className="text-gray-600">Create and verify medical prescriptions on Solana. Doctors sign, pharmacists verify. Secure, fast, and transparent.</p>
        <div className="flex items-center justify-center gap-3">
          <Link className="btn btn-primary" href="/login">Sign In</Link>
          <Link className="btn btn-secondary" href="/register">Create Account</Link>
        </div>
        <div className="text-xs text-gray-500 pt-2">
          You will need a Phantom wallet to sign prescriptions.
        </div>
      </div>
    </main>
  );
}
