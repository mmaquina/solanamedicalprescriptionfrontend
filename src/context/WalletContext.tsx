"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type PhantomProvider = {
  isPhantom?: boolean;
  isConnected?: boolean;
  publicKey?: { toString: () => string };
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signMessage?: (message: Uint8Array, display?: string) => Promise<{ signature: Uint8Array }>;
};

// PUBLIC_INTERFACE
export type WalletState = {
  connected: boolean;
  address: string | null;
  hasProvider: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signMessageBase58: (message: string) => Promise<string>;
};

const WalletContext = createContext<WalletState | undefined>(undefined);

function getProvider(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { solana?: PhantomProvider };
  if (w.solana && w.solana.isPhantom) {
    return w.solana;
  }
  return null;
}

// PUBLIC_INTERFACE
export function useWallet(): WalletState {
  /** Access wallet state and actions. */
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}

// PUBLIC_INTERFACE
export function WalletProvider({ children }: { children: React.ReactNode }) {
  /** Manages Phantom wallet connectivity and message signing. */
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [hasProvider, setHasProvider] = useState<boolean>(false);

  useEffect(() => {
    const prov = getProvider();
    setHasProvider(!!prov);
    // Auto-connect if already connected
    if (prov && prov.isConnected) {
      setConnected(true);
      setAddress(prov.publicKey?.toString() || null);
    }
  }, []);

  const connect = useCallback(async () => {
    const prov = getProvider();
    if (!prov) throw new Error("Phantom wallet not found. Please install Phantom extension.");
    await prov.connect();
    setConnected(true);
    setAddress(prov.publicKey?.toString() || null);
  }, []);

  const disconnect = useCallback(async () => {
    const prov = getProvider();
    if (!prov) return;
    await prov.disconnect();
    setConnected(false);
    setAddress(null);
  }, []);

  const signMessageBase58 = useCallback(async (message: string) => {
    const prov = getProvider();
    if (!prov) throw new Error("Wallet provider not available");
    if (!prov.signMessage) throw new Error("Wallet does not support signMessage");
    const enc = new TextEncoder();
    const signed = await prov.signMessage(enc.encode(message), "utf8");
    // base58 encode
    const signatureBytes = Array.from(signed.signature);
    const b58 = base58Encode(signatureBytes);
    return b58;
  }, []);

  const value = useMemo<WalletState>(() => ({
    connected, address, hasProvider, connect, disconnect, signMessageBase58,
  }), [connected, address, hasProvider, connect, disconnect, signMessageBase58]);

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

/**
 * Minimal base58 encoding (Bitcoin/Solana alphabet)
 * Note: This is a small, dependency-free encoder suitable for short byte arrays like signatures.
 */
const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base58Encode(bytes: number[]): string {
  if (bytes.length === 0) return "";
  // count leading zeros
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;

  // convert base256 to base58
  const input = bytes.slice();
  const encoded: number[] = [];
  let startAt = zeros;
  while (startAt < input.length) {
    let carry = 0;
    for (let i = startAt; i < input.length; i++) {
      const val = (input[i] & 0xff) + carry * 256;
      input[i] = Math.floor(val / 58);
      carry = val % 58;
    }
    encoded.push(carry);
    while (startAt < input.length && input[startAt] === 0) startAt++;
  }
  // leading zeros => '1'
  let result = "1".repeat(zeros);
  for (let i = encoded.length - 1; i >= 0; i--) {
    result += ALPHABET[encoded[i]];
  }
  return result;
}
