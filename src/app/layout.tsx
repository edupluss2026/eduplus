import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Nastaliq_Urdu, Outfit } from "next/font/google";
import "./globals.css";
import "./motion.css";

const display = Outfit({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-urdu", display: "swap" });

export const metadata: Metadata = {
  title: { default: "EduPulse AI: every child, every day, every opportunity", template: "%s | EduPulse AI" },
  description: "One school platform for head office, teachers and parents: attendance, fees, exam marking, learning support and a daily view of every child.",
};
export const viewport: Viewport = { themeColor: "#13203b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${urdu.variable}`}>
      <body>{children}</body>
    </html>
  );
}
