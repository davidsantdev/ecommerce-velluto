"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { useHidratado } from "@/lib/local";
import { capturarOrigem, useConsentimento } from "@/lib/medicao";
import { buttonClasses } from "./button-link";

/**
 * Guarda a origem da visita e carrega o Pixel do Meta só depois do aceite.
 * O id do Pixel vem de NEXT_PUBLIC_META_PIXEL_ID (sem ele, nada é carregado).
 */
export function Medicao({ pixelId }: { pixelId?: string }) {
  const [consentimento] = useConsentimento();
  const pathname = usePathname();
  const carregado = useRef(false);
  const ultimaPagina = useRef<string | null>(null);

  useEffect(() => {
    capturarOrigem();
  }, []);

  useEffect(() => {
    if (!pixelId || !consentimento?.marketing) return;
    if (!carregado.current) {
      carregado.current = true;
      /* Código oficial do Pixel do Meta (fbevents.js), carregado sob demanda. */
      const w = window as Window & { _fbq?: unknown };
      if (!w.fbq) {
        const fbq = function (...args: unknown[]) {
          const f = fbq as unknown as { callMethod?: (...a: unknown[]) => void; queue: unknown[] };
          if (f.callMethod) f.callMethod(...args);
          else f.queue.push(args);
        } as unknown as NonNullable<Window["fbq"]> & { push?: unknown; loaded?: boolean; version?: string };
        fbq.queue = [];
        fbq.push = fbq;
        fbq.loaded = true;
        fbq.version = "2.0";
        w.fbq = fbq;
        w._fbq = fbq;
        const script = document.createElement("script");
        script.async = true;
        script.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(script);
      }
      window.fbq!("init", pixelId);
    }
    if (ultimaPagina.current !== pathname) {
      ultimaPagina.current = pathname;
      window.fbq?.("track", "PageView");
    }
  }, [pixelId, consentimento, pathname]);

  return null;
}

/** Aviso de cookies (LGPD): marketing só com aceite. */
export function AvisoCookies() {
  const [consentimento, definir] = useConsentimento();
  const hidratado = useHidratado();
  if (!hidratado || consentimento) return null;

  const escolher = (marketing: boolean) => definir({ marketing, em: new Date().toISOString() });

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-[5.25rem] z-[60] mx-auto max-w-xl rounded-2xl border border-gold-600/30 bg-ivory/97 px-4 py-3 text-[0.8rem] shadow-xl shadow-wine-950/15 backdrop-blur-sm md:bottom-6 md:p-5 md:text-sm"
    >
      <p className="leading-relaxed text-ink/85">
        Usamos cookies para o site funcionar e, se você permitir, para medir nossos anúncios.{" "}
        <Link href="/privacidade" className="text-wine-700 underline underline-offset-2">
          Saiba mais
        </Link>
      </p>
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={() => escolher(true)} className={buttonClasses("wine", "flex-1 px-4 py-2.5")}>
          aceitar
        </button>
        <button
          type="button"
          onClick={() => escolher(false)}
          className={buttonClasses("outline-wine", "flex-1 px-4 py-2.5")}
        >
          só os essenciais
        </button>
      </div>
    </div>
  );
}

/** Link no rodapé para a cliente mudar a escolha de cookies. */
export function PreferenciasCookies({ className = "" }: { className?: string }) {
  const [, definir] = useConsentimento();
  return (
    <button type="button" onClick={() => definir(null)} className={className}>
      preferências de cookies
    </button>
  );
}
