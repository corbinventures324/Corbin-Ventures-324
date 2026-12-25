import type { Metadata } from "next";
import "./globals.css";
import "./luxury.css";
import VaultFrame from "@/components/VaultFrame";

const siteUrl = "https://www.corbinfamilylegacy.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Corbin Ventures | A Black Family Enterprise for Generational Wealth",
    template: "%s | Corbin Ventures",
  },
  description:
    "Corbin Ventures is building a multigenerational family institution grounded in ownership, education, enterprise and responsible stewardship.",
  applicationName: "Corbin Ventures",
  icons: {
    icon: [{ url: "/corbin-seal-mark.svg", type: "image/svg+xml" }],
    shortcut: ["/corbin-seal-mark.svg"],
    apple: [{ url: "/corbin-seal-mark.svg" }],
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Corbin Ventures",
    title: "Corbin Ventures | A Black Family Enterprise for Generational Wealth",
    description:
      "Education. Enterprise. Opportunity. One family vision carried forward across generations.",
    images: [
      {
        url: "https://images.pexels.com/photos/40510900/pexels-photo-40510900.jpeg?cs=srgb&dl=pexels-victor-chijioke-350220031-40510900.jpg&fm=jpg",
        width: 1200,
        height: 1600,
        alt: "An editorial portrait representing the Corbin family legacy vision",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corbin Ventures | A Black Family Enterprise for Generational Wealth",
    description:
      "Education. Enterprise. Opportunity. One family vision carried forward across generations.",
    images: ["https://images.pexels.com/photos/40510900/pexels-photo-40510900.jpeg?cs=srgb&dl=pexels-victor-chijioke-350220031-40510900.jpg&fm=jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <VaultFrame>{children}</VaultFrame>
      </body>
    </html>
  );
}
