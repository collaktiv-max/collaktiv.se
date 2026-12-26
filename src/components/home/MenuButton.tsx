"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export interface MenuLink {
  href: string;
  label: string;
  external?: boolean;
}

// Hamburgermeny i headern. Stängs med Esc, klick utanför eller när man
// väljer en länk.
export function MenuButton({ links }: { links: MenuLink[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const linkClass =
    "block rounded-xl px-4 py-3 text-[15px] font-bold text-[var(--color-brand-ink)] transition hover:bg-[var(--color-brand-secondary)] hover:text-[var(--color-brand-primary)] focus-visible:bg-[var(--color-brand-secondary)] focus-visible:outline-none";

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Stäng menyn" : "Öppna menyn"}
        onClick={() => setOpen((o) => !o)}
        className="grid h-11 w-11 place-items-center rounded-full text-[var(--color-brand-ink)] transition hover:bg-[var(--color-brand-secondary)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-brand-accent)]"
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>
      {open && (
        <nav
          id={menuId}
          aria-label="Meny"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 rounded-2xl border border-[var(--color-brand-border)] bg-white p-2 shadow-[0_20px_50px_-20px_rgba(15,42,31,0.45)]"
        >
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                {l.external ? (
                  <a href={l.href} className={linkClass} onClick={() => setOpen(false)}>
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className={linkClass} onClick={() => setOpen(false)}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
