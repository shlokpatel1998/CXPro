import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CXPro Demo",
  description: "CXPro 5MW hyperscaler colo prototype",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" data-accent="azure">
      <body>{children}</body>
    </html>
  );
}
