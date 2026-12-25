"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const links = [
  { href: "/about", label: "Our approach" },
  { href: "/portfolio", label: "Ventures" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/nextgen", label: "NextGen" },
  { href: "/foundation", label: "Foundation" },
  { href: "/announcements", label: "News" },
  { href: "/events", label: "Events" },
];

function Brand() {
  return (
    <Link className="legacy-brand" href="/" aria-label="Corbin Ventures home">
      <span className="legacy-brand-seal">
        <Image src="/corbin-seal-mark.svg" alt="" width={54} height={54} priority />
      </span>
      <span className="legacy-brand-copy">
        <strong>CORBIN VENTURES</strong>
        <small>THE CORBIN FAMILY LEGACY</small>
      </span>
    </Link>
  );
}

export default function VaultFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname === "/") return <>{children}</>;

  return (
    <div className="site-interior">
      <header className="legacy-header legacy-interior-header">
        <Brand />
        <button
          className="legacy-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="legacy-interior-navigation"
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <nav
          id="legacy-interior-navigation"
          className={menuOpen ? "legacy-interior-nav is-open" : "legacy-interior-nav"}
          aria-label="Main navigation"
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link className="legacy-portal-link" href="/login" onClick={() => setMenuOpen(false)}>
            Member portal <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </header>
      <div className="legacy-breadcrumb">
        <Link href="/">CORBIN VENTURES</Link>
        <span>/</span>
        <span>{pathname.replace(/^\//, "").replaceAll("-", " ").toUpperCase()}</span>
      </div>
      <div className="interior-content">{children}</div>
      <footer className="legacy-footer legacy-interior-footer">
        <Brand />
        <span>BUILDING A STRONGER FOUNDATION FOR WHAT COMES NEXT.</span>
        <span>© {new Date().getFullYear()} CORBIN VENTURES LLC</span>
      </footer>
    </div>
  );
}
