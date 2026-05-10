import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Statfolio",
  description: "Public stat cards for README profiles.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
