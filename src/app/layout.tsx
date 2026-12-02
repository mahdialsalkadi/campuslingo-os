import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusLingo OS — Student Study OS",
  description:
    "Unified UTM e-Learning sync, Co-op Slide Studio, Voice FSRS Raid, and Assignment Coach.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
