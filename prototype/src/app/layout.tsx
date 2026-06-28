import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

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
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
