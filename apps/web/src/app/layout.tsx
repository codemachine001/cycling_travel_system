import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cycling Travel System",
  description: "Leisure cycling routes — Shenzhen & Hong Kong first",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
