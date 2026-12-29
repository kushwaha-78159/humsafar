import type { Metadata, Viewport } from "next";
import "./globals.css";
import ScrollMotion from "./ScrollMotion";

export const metadata: Metadata = {
  title: "For Hema — Our Love Story",
  description: "A love letter for Hema, our memories, and promises made to last.",
  applicationName: "For Hema — Our Love Story",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "For Hema — Our Love Story",
    description: "From one heart to another.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fff4f8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}<ScrollMotion /></body>
    </html>
  );
}
