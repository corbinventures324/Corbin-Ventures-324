import type { Metadata } from "next";
import "./globals.css";
import VaultFrame from "@/components/VaultFrame";

export const metadata: Metadata = {
  title: "Corbin Ventures | A Legacy in Motion",
  description: "A family enterprise shaped by knowledge, ambition and opportunity across generations."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><VaultFrame>{children}</VaultFrame></body></html>;
}
