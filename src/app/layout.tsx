import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { WalletProvider } from "@/context/WalletContext";
import { NotificationProvider } from "@/context/NotificationContext";
import NotificationToaster from "@/components/NotificationToaster";

export const metadata: Metadata = {
  title: "MedChain Dashboard",
  description: "Light-themed dashboard for doctors and pharmacists using Solana for prescription signing and verification.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthProvider>
          <WalletProvider>
            <NotificationProvider>
              {children}
              <NotificationToaster />
            </NotificationProvider>
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
