"use client";

/**
 * API client wrapper for backend endpoints.
 * Reads NEXT_PUBLIC_BACKEND_API_URL from environment.
 * Adds Authorization header automatically when a JWT token is present.
 */

export type Role = "doctor" | "pharmacist";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  full_name: string;
  role: Role;
}

export interface Token {
  access_token: string;
  token_type?: string;
}

export interface MedicationItem {
  name: string;
  dosage: string;
  quantity: string;
}

export interface PrescriptionCreate {
  patient_name: string;
  patient_dob: string;
  medications: MedicationItem[];
  notes?: string | null;
}

export interface PrescriptionUpdate {
  medications?: MedicationItem[] | null;
  notes?: string | null;
}

export interface PrescriptionPublic extends PrescriptionCreate {
  id: string;
  doctor_id: string;
  status: "created" | "signed" | "verified" | "cancelled" | string;
  created_at: string;
  updated_at: string;
  signature?: string | null;
  verified_by?: string | null;
  verified_at?: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:3001";

function getAuthHeaders(): HeadersInit {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// PUBLIC_INTERFACE
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  /** Generic fetch to backend with error handling and auth header */
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
      ...getAuthHeaders(),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = JSON.stringify(data);
    } catch {
      detail = await res.text();
    }
    throw new Error(`API ${res.status} ${res.statusText}: ${detail}`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json() as Promise<T>;
  }
  // Fallback for non-JSON responses (e.g., plain text)
  return res.text() as unknown as T;
}

export const AuthAPI = {
  // PUBLIC_INTERFACE
  async login(payload: LoginRequest): Promise<Token> {
    /** Login to obtain JWT token. */
    return apiFetch<Token>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  // PUBLIC_INTERFACE
  async register(payload: RegisterRequest): Promise<UserProfile> {
    /** Register a new user with role. */
    return apiFetch<UserProfile>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  // PUBLIC_INTERFACE
  async me(): Promise<UserProfile> {
    /** Get the current authenticated user profile. */
    return apiFetch<UserProfile>("/auth/me");
  },
};

export const PrescriptionAPI = {
  // PUBLIC_INTERFACE
  async create(payload: PrescriptionCreate): Promise<PrescriptionPublic> {
    /** Create a new prescription (doctor only). */
    return apiFetch<PrescriptionPublic>("/prescriptions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  // PUBLIC_INTERFACE
  async list(status_filter?: string | null): Promise<PrescriptionPublic[]> {
    /** List prescriptions, scope depends on role. */
    const qs = status_filter ? `?status_filter=${encodeURIComponent(status_filter)}` : "";
    return apiFetch<PrescriptionPublic[]>(`/prescriptions${qs}`);
    },
  // PUBLIC_INTERFACE
  async get(id: string): Promise<PrescriptionPublic> {
    /** Get a prescription by id. */
    return apiFetch<PrescriptionPublic>(`/prescriptions/${id}`);
  },
  // PUBLIC_INTERFACE
  async update(id: string, payload: PrescriptionUpdate): Promise<PrescriptionPublic> {
    /** Update an existing prescription (doctor only when allowed). */
    return apiFetch<PrescriptionPublic>(`/prescriptions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  // PUBLIC_INTERFACE
  async remove(id: string): Promise<void> {
    /** Delete a prescription (doctor only if not verified). */
    await apiFetch(`/prescriptions/${id}`, { method: "DELETE" });
  },
  // PUBLIC_INTERFACE
  async sign(id: string, signature: string): Promise<PrescriptionPublic> {
    /** Attach a blockchain signature to a prescription. */
    const qs = `?signature=${encodeURIComponent(signature)}`;
    return apiFetch<PrescriptionPublic>(`/prescriptions/${id}/sign${qs}`, { method: "POST" });
  },
  // PUBLIC_INTERFACE
  async verify(id: string): Promise<PrescriptionPublic> {
    /** Verify a signed prescription (pharmacist only). */
    return apiFetch<PrescriptionPublic>(`/prescriptions/${id}/verify`, { method: "POST" });
  },
};

export const SolanaAPI = {
  // PUBLIC_INTERFACE
  async sendSignedTransaction(signed_tx_base64: string): Promise<{ signature: string }> {
    /** Send a signed transaction (base64) and receive a signature string. */
    const qs = `?signed_tx_base64=${encodeURIComponent(signed_tx_base64)}`;
    return apiFetch<{ signature: string }>(`/solana/send-transaction${qs}`, { method: "POST" });
  },
  // PUBLIC_INTERFACE
  async getSignatureStatus(signature: string): Promise<unknown> {
    /** Get the status for a Solana transaction signature. */
    return apiFetch(`/solana/tx/${encodeURIComponent(signature)}`);
  },
};

export function getWebSocketUrl(path: string): string {
  const base = API_BASE.replace(/^http/, "ws");
  return `${base}${path}`;
}
