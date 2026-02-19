import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Iroh Mission Control",
  description: "OpenClaw Operations Dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-surface-900 text-gray-200 min-h-screen">
        {children}
      </body>
    </html>
  );
}
