import Link from "next/link";
import type { ReactNode } from "react";

export type LegacyPillar = { number: string; title: string; description: string; href: string };

export function PageHeader({ index, eyebrow, title, lead, children }: { index?: string; eyebrow: string; title: ReactNode; lead: string; children?: ReactNode }) {
  return <header className="legacy-page-header">
    <div className="legacy-page-kicker">{index ? index + " / " : ""}{eyebrow}</div>
    <h1>{title}</h1>
    <p>{lead}</p>
    {children ? <div className="legacy-page-actions">{children}</div> : null}
  </header>;
}

export function MetalWoodCard({ number, title, description, href, children }: { number?: string; title: string; description?: string; href?: string; children?: ReactNode }) {
  const content = <>
    {number ? <span className="legacy-card-index">{number}</span> : null}
    <h3>{title}</h3>
    {description ? <p>{description}</p> : null}
    {children}
    {href ? <span className="legacy-card-arrow" aria-hidden="true">↗</span> : null}
  </>;
  return href ? <Link className="legacy-metal-card" href={href}>{content}</Link> : <article className="legacy-metal-card">{content}</article>;
}

export function PillarGrid({ items }: { items: LegacyPillar[] }) {
  return <div className="legacy-pillar-grid">{items.map(item => <MetalWoodCard key={item.number} number={item.number} title={item.title} description={item.description} href={item.href} />)}</div>;
}

export function DivisionTemplate({ index, name, eyebrow, overview, mandate, focus, previous, next, children }: {
  index: string; name: string; eyebrow: string; overview: string; mandate: string; focus: string[];
  previous?: { href: string; label: string }; next?: { href: string; label: string }; children?: ReactNode;
}) {
  return <div className="legacy-division-template">
    <PageHeader index={index} eyebrow={eyebrow} title={<>{name}<br /><em>Purpose. Stewardship. Continuity.</em></>} lead={overview} />
    <div className="legacy-division-summary">
      <MetalWoodCard number="01 / OVERVIEW" title="Division overview" description={overview} />
      <MetalWoodCard number="02 / MANDATE" title="Our mandate" description={mandate} />
      <MetalWoodCard number="03 / KEY FOCUS" title="Focus areas"><ul>{focus.map(item => <li key={item}>{item}</li>)}</ul></MetalWoodCard>
    </div>
    {children}
    <nav className="legacy-division-nav" aria-label="Division navigation">
      {previous ? <Link href={previous.href}>← PREVIOUS DIVISION <strong>{previous.label}</strong></Link> : <Link href="/divisions">← ALL DIVISIONS</Link>}
      <Link href="/divisions">VIEW ALL SIX DIVISIONS</Link>
      {next ? <Link href={next.href}>NEXT DIVISION → <strong>{next.label}</strong></Link> : <Link href="/divisions">BACK TO DIVISIONS →</Link>}
    </nav>
  </div>;
}

export function CrestMark({ variant = "standard" }: { variant?: "standard" | "compact" | "watermark" }) {
  if (variant === "compact") return <span className="legacy-crest legacy-crest-compact" aria-hidden="true">C</span>;
  return <span className={variant === "watermark" ? "legacy-crest legacy-crest-watermark" : "legacy-crest legacy-crest-standard"} aria-hidden="true"><img src="/corbin-crest-generated.svg" alt="" /></span>;
}
