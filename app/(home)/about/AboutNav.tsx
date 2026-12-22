"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  ["Home", "/"],
  ["Work", "/#work"],
  ["Services", "/#services"],
  ["About", "/about"],
  ["Contact", "/#contact"],
];

/* Same pill as the home page. A tap outside, a scroll or Escape closes it. */
export default function AboutNav() {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const y = window.scrollY;
    const tap = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const scroll = () => {
      if (Math.abs(window.scrollY - y) > 80) setOpen(false);
    };
    document.addEventListener("click", tap);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      document.removeEventListener("click", tap);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    };
  }, [open]);

  return (
    <nav ref={nav} className={open ? "nav open" : "nav"}>
      <Link className="logo" href="/" aria-label="Veyra Creatives home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="wm" src="/v2/veyra_pearl.png" alt="Véyra" width={70} height={30} />
        <span className="lst">✦</span>
      </Link>
      <div className="links">
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} className={href === "/about" ? "on" : undefined} aria-current={href === "/about" ? "page" : undefined} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </div>
      <button type="button" className="mbtn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        ☰
      </button>
      <Link className="btn" href="/#contact">
        <span className="p">Free brand audit</span>
        <span className="c">→</span>
      </Link>
    </nav>
  );
}
