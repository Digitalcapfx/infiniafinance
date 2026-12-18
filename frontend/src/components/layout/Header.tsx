"use client";

import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import Logo from "./Logo";
import { NAV } from "./nav";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur">
      {/* Bandeau supérieur bleu : liens rapides (texte blanc, pas de logo sur fond bleu) */}
      <div className="bg-infinia-blue text-white">
        <div className="flex h-9 w-full items-center justify-end px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <Link href="/suivi-demande" className="hidden hover:text-infinia-cyan sm:inline">Suivre ma demande</Link>
            <Link href="/agences" className="hidden hover:text-infinia-cyan sm:inline">Agences</Link>
            <Link href="/faq" className="inline-flex min-h-9 items-center px-1 hover:text-infinia-cyan">FAQ</Link>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-100">
        <div className="flex h-20 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo size={58} priority />

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center">
              {NAV.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <li key={item.href} className="group relative">
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition xl:px-3
                        ${active ? "text-infinia-orange" : "text-infinia-night hover:text-infinia-blue"}`}
                    >
                      {item.label}
                      {item.children && <ChevronDown size={14} aria-hidden />}
                    </Link>
                    {item.children && (
                      <div className="invisible absolute left-0 top-full w-64 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                        <ul className="card p-2">
                          {item.children.map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-infinia-mist hover:text-infinia-blue">
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/espace-client" className="btn-outline !px-3 !py-2.5 xl:!px-4" aria-label="Espace client">
              <UserRound size={16} aria-hidden /> <span className="hidden xl:inline">Espace client</span>
            </Link>
            <Link href="/ouvrir-un-compte" className="btn-accent !px-4 !py-2.5">Ouvrir un compte</Link>
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-infinia-blue lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigation mobile" className="border-b border-slate-100 bg-white lg:hidden">
          <ul className="container-infinia space-y-1 py-4">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block rounded-lg px-3 py-2.5 font-semibold hover:bg-infinia-mist">
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="grid grid-cols-2 gap-2 pt-3">
              <Link href="/espace-client" className="btn-outline !py-2.5">Espace client</Link>
              <Link href="/ouvrir-un-compte" className="btn-accent !py-2.5">Ouvrir un compte</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
