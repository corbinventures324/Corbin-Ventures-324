"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const links = [
  { href: "/about", label: "Our Legacy" },
  { href: "/divisions", label: "Divisions" },
  { href: "/nextgen", label: "Training Hub" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/events", label: "Gatherings" },
  { href: "/portfolio", label: "Ventures" },
  { href: "/family", label: "Family" },
  { href: "/council", label: "Family Council" },
  { href: "/finance/stewardship", label: "Family Office" },
  { href: "/directory", label: "Directory" },
  { href: "/announcements", label: "Updates" }
];

function Brand() {
  return <Link className="vault-brand" href="/"><Image src="/corbin-seal-mark.svg" alt="" width={46} height={46}/><span>THE CORBIN<small>FAMILY LEGACY</small></span></Link>;
}

export default function VaultFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  if (pathname === "/") return <>{children}</>;
  return <div className="site-interior">
    <header className="interior-nav">
      <Brand />
      <button className="mobile-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="interior-navigation" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? "Close" : "Menu"}</button>
      <nav id="interior-navigation" className={menuOpen ? "is-open" : ""} aria-label="Main navigation">
        {links.map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
        <Link className="interior-access-link" href="/profile" onClick={() => setMenuOpen(false)}>My profile</Link>
      </nav>
    </header>
    <div className="interior-breadcrumb"><Link href="/">THE CORBIN FAMILY LEGACY</Link><span>/</span><span>{pathname.replace("/", "").replaceAll("-", " ").toUpperCase()}</span></div>
    <div className="interior-content">{children}</div>
    <footer className="interior-footer"><Brand/><span>BUILDING WEALTH. BUILDING PEOPLE. BUILDING GENERATIONS.</span><span>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY</span></footer>
  </div>;
}
