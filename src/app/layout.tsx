import type { Metadata, Viewport } from "next";
import { Baloo_2, Baloo_Thambi_2, Mukta, Mukta_Malar } from "next/font/google";
import "./globals.css";

const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["400", "600"], variable: "--mukta" });
const malar = Mukta_Malar({ subsets: ["tamil"], weight: ["400", "600"], variable: "--malar", preload: false });
const baloo = Baloo_2({ subsets: ["latin", "devanagari"], variable: "--baloo" });
const thambi = Baloo_Thambi_2({ subsets: ["tamil"], variable: "--thambi", preload: false });

export const metadata: Metadata = {
  title: "Ruko: check before you pay",
  description: "Check a message, call or loan paper for warning signs, in English, Tamil or Hindi.",
};
export const viewport: Viewport = { themeColor: "#08495a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mukta.variable} ${malar.variable} ${baloo.variable} ${thambi.variable}`}>
      <body>{children}</body>
    </html>
  );
}
