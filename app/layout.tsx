import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GroundedListings",
  description: "AI-powered product intelligence for Print-on-Demand sellers.",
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
