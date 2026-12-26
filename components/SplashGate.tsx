"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CrestMark } from "@/components/LegacyDesign";

export default function SplashGate({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [closing, setClosing] = useState(false);
  const [remember, setRemember] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const remembered = window.localStorage.getItem("corbin-legacy-remember") === "yes";
      const enteredThisSession = window.sessionStorage.getItem("corbin-legacy-entered") === "yes";
      if (remembered || enteredThisSession) setVisible(false);
    } catch {
      // Storage can be unavailable in private browsing; the gate remains dismissible.
    }
    setReady(true);
  }, []);

  const enter = () => {
    try {
      window.sessionStorage.setItem("corbin-legacy-entered", "yes");
      if (remember) window.localStorage.setItem("corbin-legacy-remember", "yes");
    } catch {
      // The transition still works without persistent storage.
    }
    setClosing(true);
    const delay = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 520;
    window.setTimeout(() => setVisible(false), delay);
  };

  return (
    <>
      {children}
      {ready && visible && (
        <section className={closing ? "cl-splash is-closing" : "cl-splash"} aria-label="The Corbin Family Legacy introduction">
          <div className="cl-splash-panel">
            <div className="cl-splash-crest"><CrestMark variant="standard" /></div>
            <p className="cl-splash-kicker">A MULTIGENERATIONAL FAMILY INSTITUTION</p>
            <p className="cl-splash-name">THE CORBIN<br /><span>FAMILY LEGACY</span></p>
            <p className="cl-splash-line">Built with purpose. Strengthened by generations.</p>
            <button className="cl-splash-enter" type="button" onClick={enter}>ENTER THE LEGACY <span aria-hidden="true">↗</span></button>
            <label className="cl-splash-remember"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Remember this device</label>
            <button className="cl-splash-skip" type="button" onClick={enter}>SKIP INTRODUCTION</button>
          </div>
          <span className="cl-splash-corner cl-splash-corner-left">CORBIN FAMILY LEGACY / EST. WITH PURPOSE</span>
          <span className="cl-splash-corner cl-splash-corner-right">OWNERSHIP · KNOWLEDGE · CONTINUITY</span>
        </section>
      )}
    </>
  );
}
