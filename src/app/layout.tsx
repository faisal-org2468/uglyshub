import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ugly's Hub — Gold on Black. Ugly on Purpose.",
  description: "3D elliptical clothing carousel in gold & black glass neumorphism. Admin-uploaded drops, before/after intro, dither-burst logo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
