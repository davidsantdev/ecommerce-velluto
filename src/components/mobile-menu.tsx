"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { contact, external, whatsappLink } from "@/lib/site";
import { CloseIcon, InstagramIcon, MenuIcon, WhatsAppIcon } from "./icons";
import { Sparkle } from "./ornaments";

type Item = { href: string; label: string };
type Lists = { categorias: Item[]; ocasioes: Item[] };

/**
 * Menu lateral do celular, no veludo vinho do site. Vai direto no <body> (portal):
 * o cabeçalho tem desfoque de fundo, que prenderia o menu dentro dele.
 */
export function MobileMenu(lists: Lists) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menu"
        aria-expanded={open}
        className="grid size-11 place-items-center text-wine-700 md:hidden"
      >
        <MenuIcon className="size-6" />
      </button>
      {open && createPortal(<Drawer {...lists} onClose={close} />, document.body)}
    </>
  );
}

function Drawer({ categorias, ocasioes, onClose }: Lists & { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0 bg-wine-950/50"
        onClick={onClose}
      />
      <div className="velvet absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col text-blush shadow-2xl">
        <div className="flex items-center justify-between px-5 pt-4">
          <span className="pl-[0.38em] font-serif text-2xl tracking-[0.38em] text-gold-500">VELLUTO</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="-mr-2 grid size-11 place-items-center text-blush"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 pb-6">
          <Link
            href="/categorias"
            onClick={onClose}
            className="mt-5 flex items-center justify-between rounded-2xl border border-gold-500/30 px-4 py-3 font-serif text-xl text-ivory"
          >
            todas as categorias
            <span aria-hidden className="text-gold-400">→</span>
          </Link>
          <MenuGroup title="coleções" items={categorias} onNavigate={onClose} />
          <MenuGroup title="para cada momento" items={ocasioes} onNavigate={onClose} />
          <ul className="mt-6 border-t border-gold-500/20 pt-4">
            <li>
              <Link href="/" onClick={onClose} className="block py-2 font-serif text-xl text-ivory italic">
                início
              </Link>
            </li>
            <li>
              <Link href="/busca" onClick={onClose} className="block py-2 font-serif text-xl text-ivory italic">
                buscar
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-3 border-t border-gold-500/20 px-5 py-5">
          <a
            href={whatsappLink()}
            {...external}
            className="flex items-center gap-2.5 text-[0.7rem] uppercase tracking-[0.22em] text-gold-300"
          >
            <WhatsAppIcon className="size-4" />
            {contact.whatsappDisplay}
          </a>
          <a
            href={contact.instagramUrl}
            {...external}
            className="flex items-center gap-2.5 text-[0.7rem] uppercase tracking-[0.22em] text-blush/80"
          >
            <InstagramIcon className="size-4" />
            {contact.instagramHandle}
          </a>
        </div>
      </div>
    </div>
  );
}

function MenuGroup({ title, items, onNavigate }: { title: string; items: Item[]; onNavigate: () => void }) {
  return (
    <div className="mt-6">
      <p className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.3em] text-gold-400">
        <Sparkle className="size-2" />
        {title}
      </p>
      <ul className="mt-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} onClick={onNavigate} className="block py-2 font-serif text-2xl text-ivory">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
