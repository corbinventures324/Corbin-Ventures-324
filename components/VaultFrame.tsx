"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import CrestMark from "@/components/CrestMark";

const links = [
  { href: "/about", label: "Our Philosophy" },
  { href: "/divisions", label: "Six Divisions" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/ventures", label: "Corbin Ventures" },
  { href: "/capital", label: "Corbin Capital" },
  { href: "/foundation", label: "Corbin Foundation" },
  { href: "/finance/stewardship", label: "Corbin Family Office" },
  { href: "/council", label: "Corbin Family Council" },
  { href: "/nextgen", label: "NextGen" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/events", label: "Gatherings" },
  { href: "/family", label: "Family" },
  { href: "/directory", label: "Directory" },
  { href: "/announcements", label: "Updates" },
  { href: "/contact", label: "Contact" }
];

const labels: Record<string,string> = {
  about: "Our Philosophy", divisions: "Six Divisions", ventures: "Corbin Ventures",
  capital: "Corbin Capital", nextgen: "Corbin NextGen", foundation: "Corbin Foundation",
  council: "Corbin Family Council", finance: "Corbin Family Office", stewardship: "Family Office",
  login: "Family Access", portal: "Member Portal", contact: "Contact & Inquiry",
  portfolio: "Portfolio", opportunities: "Opportunities", events: "Gatherings",
  family: "Family", directory: "Family Directory", announcements: "Family Updates",
  profile: "My Profile", register: "Create Account", "forgot-password": "Password Recovery",
  "reset-password": "Reset Password", legacy: "Wealth Philosophy", executive: "Executive Office"
};

function Brand() {
  return <Link className="legacy-brand" href="/" aria-label="The Corbin Family Legacy home">
    <span className="legacy-brand-mark"><CrestMark variant="compact" /></span>
    <span>THE CORBIN<small>FAMILY LEGACY</small></span>
  </Link>;
}

export default function VaultFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  if (pathname === "/") return <>{children}</>;

  const segments = pathname.split("/").filter(Boolean);
  const current = labels[segments[segments.length - 1]] ?? segments[segments.length - 1]?.replaceAll("-", " ") ?? "The Legacy";
  const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  return <div className="legacy-shell">
    <a className="legacy-skip-link" href="#main-content">Skip to content</a>
    <header className="legacy-header">
      <Brand />
      <button className="legacy-menu-button" type="button" aria-expanded={menuOpen} aria-controls="legacy-primary-nav" onClick={() => setMenuOpen(value => !value)}>
        <span>{menuOpen ? "CLOSE" : "MENU"}</span><span className="legacy-menu-glyph" aria-hidden="true">{menuOpen ? "−" : "+"}</span>
      </button>
      <nav id="legacy-primary-nav" className={menuOpen ? "legacy-primary-nav is-open" : "legacy-primary-nav"} aria-label="Primary navigation">
        {links.map(item => <Link key={item.href} href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
      </nav>
      <Link className="legacy-access-link" href="/login">FAMILY ACCESS <span aria-hidden="true">↗</span></Link>
    </header>
    <div className="legacy-breadcrumb" aria-label="Breadcrumb"><Link href="/">HOME</Link><span aria-hidden="true">/</span>{segments.length > 1 ? <><Link href={"/" + segments[0]}>{labels[segments[0]] ?? segments[0].toUpperCase()}</Link><span aria-hidden="true">/</span></> : null}<span aria-current="page">{current.toUpperCase()}</span></div>
    <div id="main-content" className="legacy-shell-content">{children}</div>
    <footer className="legacy-footer"><div className="legacy-footer-watermark"><CrestMark variant="watermark" /></div>
      <div className="legacy-footer-top"><Brand /><p>BUILDING WEALTH. BUILDING PEOPLE.<br />BUILDING GENERATIONS.</p></div>
      <div className="legacy-footer-links"><Link href="/about">OUR PHILOSOPHY</Link><Link href="/divisions">SIX DIVISIONS</Link><Link href="/portfolio">PORTFOLIO</Link><Link href="/contact">CONTACT</Link><Link href="/login">FAMILY ACCESS</Link></div>
      <small>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY. ALL RIGHTS RESERVED.</small>
    </footer>
  </div>;
}
