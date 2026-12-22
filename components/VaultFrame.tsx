"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const links = [
  { href: "/about", label: "Our philosophy" },
  { href: "/legacy", label: "Generational wealth" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/divisions", label: "Divisions" },
  { href: "/family", label: "Family" },
  { href: "/family/tree", label: "Family tree" },
  { href: "/family/archive", label: "Family archive" },
  { href: "/council", label: "Family Council" },
  { href: "/finance/stewardship", label: "Family Office" },
  { href: "/nextgen", label: "NextGen" },
  { href: "/events", label: "Gatherings" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/directory", label: "Directory" },
  { href: "/announcements", label: "Updates" },
];

function Brand() {
  return <Link className="vault-brand" href="/"><span className="brand-seal">C</span><span>THE CORBIN FAMILY LEGACY<small>ONE FAMILY · MULTIPLE GENERATIONS</small></span></Link>;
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
    <div className="interior-breadcrumb"><Link href="/">THE CORBIN FAMILY LEGACY</Link><span>/</span><span>{pathname.replace("/", "").replace("-", " ").toUpperCase()}</span></div>
    <div className="interior-content">{children}</div>
    <footer className="interior-footer"><Brand/><span>BUILDING A LEGACY THAT MOVES FORWARD.</span><span>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY</span></footer>
  </div>;
}
