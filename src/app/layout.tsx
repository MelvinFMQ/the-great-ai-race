import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Great AI Race (2026–2035) — Playful Civ 5 AI Strategy",
  description:
    "Ten-year Silicon Valley strategy game powered by 7 parallel Gemini agents, Google Search grounding, Gemini Text-to-Speech, and live Webcam + Voice Sincerity Judge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className="bg-[#f8fafc] text-[#0f172a] antialiased m-0 p-0 lg:h-screen lg:overflow-hidden flex flex-col">
        {children}
      </body>
    </html>
  );
}
