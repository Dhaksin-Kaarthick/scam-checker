import type { Metadata, Viewport } from "next";
import { Mukta, Mukta_Malar } from "next/font/google";
import "./globals.css";

const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["400", "600", "800"], variable: "--mukta" });
const malar = Mukta_Malar({ subsets: ["tamil"], weight: ["400", "600", "800"], variable: "--malar", preload: false });

export const metadata: Metadata = {
  title: "Ruko: check before you pay",
  description: "Check a message, call or loan paper for warning signs, in English, Tamil or Hindi.",
};
export const viewport: Viewport = { themeColor: "#ffcf00" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mukta.variable} ${malar.variable}`}>
      <body>{children}</body>
    </html>
  );
}
