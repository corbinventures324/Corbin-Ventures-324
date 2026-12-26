"use client";

export default function CrestMark({ variant = "standard" }: { variant?: "standard" | "compact" | "watermark" }) {
  if (variant === "compact") return <span className="legacy-crest legacy-crest-compact" aria-hidden="true">C</span>;
  return <span className={variant === "watermark" ? "legacy-crest legacy-crest-watermark" : "legacy-crest legacy-crest-standard"} aria-hidden="true"><img src="/corbin-crest-generated.svg" alt="" /></span>;
}
