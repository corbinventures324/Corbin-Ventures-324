import type { Metadata } from "next";
import "./globals.css";
import "./design-system.css";
import VaultFrame from "@/components/VaultFrame";

export const metadata: Metadata = {
  title: "The Corbin Family Legacy | Building Wealth. Building People. Building Generations.",
  description: "A multigenerational family enterprise for business ownership, capital stewardship, education, philanthropy, family governance and legacy preservation.",
  openGraph: {
    title: "The Corbin Family Legacy",
    description: "Building wealth. Building people. Building generations.",
    images: ["/vault-interior.webp"]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><VaultFrame>{children}</VaultFrame></body></html>;
}
