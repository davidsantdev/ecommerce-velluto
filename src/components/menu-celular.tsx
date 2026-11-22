"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IconeFechar, IconeMenu } from "./icones";
import { linkWhatsApp, linkInstagram, site } from "@/lib/site";

type Item = { href: string; rotulo: string };

export function MenuCelular({ links }: { links: Item[] }) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    document.body.style.overflow = aberto ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [aberto]);

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label="Abrir menu"
        aria-expanded={aberto}
        className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-creme-escuro md:hidden"
      >
        <IconeMenu />
      </button>

      {aberto && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-tinta/40"
            onClick={() => setAberto(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-creme shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-linha px-4">
              <span className="font-serif text-xl tracking-[0.25em] uppercase">{site.marca}</span>
              <button
                type="button"
                onClick={() => setAberto(false)}
                aria-label="Fechar menu"
                className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-creme-escuro"
              >
                <IconeFechar />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-2">
              <ul>
                <li>
                  <Link href="/" onClick={() => setAberto(false)} className="block border-b border-linha py-4 text-lg">
                    Início
                  </Link>
                </li>
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => setAberto(false)}
                      className="block border-b border-linha py-4 text-lg"
                    >
                      {l.rotulo}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/busca"
                    onClick={() => setAberto(false)}
                    className="block border-b border-linha py-4 text-lg"
                  >
                    Buscar
                  </Link>
                </li>
              </ul>
            </nav>
            <div className="space-y-2 border-t border-linha p-4 text-sm">
              <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="block text-vinho">
                WhatsApp {site.whatsappExibicao}
              </a>
              <a href={linkInstagram} target="_blank" rel="noopener noreferrer" className="block text-suave">
                @{site.instagram}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
