"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "./store";

const NAV = [
  { href: "/", label: "Today", icon: "◉" },
  { href: "/plan", label: "Plan", icon: "▦" },
  { href: "/timer", label: "Timer", icon: "◷" },
  { href: "/guide", label: "Guide", icon: "☰" },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { unit, setUnit, sync } = useStore();

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            TB
          </span>
          <div>
            <p className="brand-name">The Blueprint</p>
            <p className="brand-sub">LA Marathon · March 7, 2027</p>
          </div>
        </div>
        <div className="top-actions">
          <div className="unit-toggle" role="group" aria-label="Distance units">
            <button type="button" className={unit === "km" ? "on" : ""} onClick={() => setUnit("km")}>
              km
            </button>
            <button type="button" className={unit === "mi" ? "on" : ""} onClick={() => setUnit("mi")}>
              mi
            </button>
          </div>
          <span className="sync-pill" title={sync === "cloud" ? "Saved to your account" : "Saved on this device"}>
            {sync === "cloud" ? "Saved" : "On device"}
          </span>
        </div>
      </header>

      <nav className="rail" aria-label="Primary">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={path === item.href ? "active" : ""}>
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <main className="main">{children}</main>

      <nav className="tabbar" aria-label="Primary">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={path === item.href ? "active" : ""}>
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
