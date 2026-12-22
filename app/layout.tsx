import type { Metadata } from "next";
import "./globals.css";
import VaultFrame from "@/components/VaultFrame";

export const metadata: Metadata = {
  title: "The Corbin Family Legacy | One Family. One Vision.",
  description: "The digital headquarters for Corbin family enterprise, capital, education, governance and generational opportunity."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><VaultFrame>{children}</VaultFrame></body></html>;
}
