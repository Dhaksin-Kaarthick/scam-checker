import type { Metadata, Viewport } from "next";
import { Baloo_2, Baloo_Bhai_2, Baloo_Bhaina_2, Baloo_Chettan_2, Baloo_Da_2, Baloo_Paaji_2, Baloo_Tamma_2, Baloo_Tammudu_2, Baloo_Thambi_2, Mukta, Mukta_Malar } from "next/font/google";
import "./globals.css";

const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["400", "600"], variable: "--mukta" });
const malar = Mukta_Malar({ subsets: ["tamil"], weight: ["400", "600"], variable: "--malar", preload: false });
const baloo = Baloo_2({ subsets: ["latin", "devanagari"], variable: "--baloo" });
const thambi = Baloo_Thambi_2({ subsets: ["tamil"], variable: "--thambi", preload: false });

const tammudu = Baloo_Tammudu_2({ subsets: ["telugu"], variable: "--tammudu", preload: false });
const tamma = Baloo_Tamma_2({ subsets: ["kannada"], variable: "--tamma", preload: false });
const chettan = Baloo_Chettan_2({ subsets: ["malayalam"], variable: "--chettan", preload: false });
const da = Baloo_Da_2({ subsets: ["bengali"], variable: "--da", preload: false });
const bhai = Baloo_Bhai_2({ subsets: ["gujarati"], variable: "--bhai", preload: false });
const paaji = Baloo_Paaji_2({ subsets: ["gurmukhi"], variable: "--paaji", preload: false });
const bhaina = Baloo_Bhaina_2({ subsets: ["oriya"], variable: "--bhaina", preload: false });
const fonts = [mukta, malar, baloo, thambi, tammudu, tamma, chettan, da, bhai, paaji, bhaina];

export const metadata: Metadata = {
  metadataBase: new URL("https://ruko-scam-checker.vercel.app"),
  title: "Ruko: check before you pay",
  description: "Check a message, call or loan paper for warning signs, in 11 Indian languages, by text, voice or photo.",
};
export const viewport: Viewport = { themeColor: "#08495a" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts.map((font) => font.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}
