import type { Metadata } from "next";
import "./globals.css";
import "./celestial-garden.css";
import "./heartbeat-scroll.css";
import "./celestial-timepieces.css";

export const metadata: Metadata = {
  title: "Tarocchi Between Us",
  description: "A private two player tarocchi game. can u keep up",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
