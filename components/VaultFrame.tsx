"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

function Brand() {
  return <a className="vault-brand" href="/"><span className="brand-seal">CV</span><span>CORBIN VENTURES<small>PRIVATE FAMILY ENTERPRISE</small></span></a>;
}

export default function VaultFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") return <>{children}</>;
  return <div className="site-interior">
    <header className="interior-nav"><Brand/><nav aria-label="Main navigation"><a href="/about">Our philosophy</a><a href="/portfolio">Portfolio</a><a href="/nextgen">NextGen</a><a href="/events">Gatherings</a><a href="/opportunities">Opportunities</a><a href="/login">Family access</a></nav></header>
    <div className="interior-content">{children}</div>
    <footer className="interior-footer"><Brand/><span>BUILDING A LEGACY THAT MOVES FORWARD.</span><span>© {new Date().getFullYear()} CORBIN VENTURES</span></footer>
  </div>;
}
