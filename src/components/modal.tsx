"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

import { CloseIcon } from "./icons";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "sheet" sobe de baixo no celular e vira janela no computador; "drawer" vem da direita. */
  variant?: "sheet" | "drawer";
  children: React.ReactNode;
  footer?: React.ReactNode;
};

/** Janela por cima da página, no marfim do site. Fecha com Esc, no X ou tocando fora. */
export function Modal({ open, onClose, title, variant = "sheet", children, footer }: Props) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const anterior = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      anterior?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const painel =
    variant === "drawer"
      ? "inset-y-0 right-0 w-full max-w-md"
      : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[88dvh] md:w-full md:max-w-2xl md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl";

  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0 bg-wine-950/55 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`absolute flex flex-col bg-ivory text-ink shadow-2xl outline-none ${painel}`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-wine-900/10 px-5 py-3">
          <h2 id={titleId} className="font-serif text-2xl leading-tight text-wine-800">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-wine-700 hover:bg-wine-700/5"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="border-t border-wine-900/10 bg-ivory px-5 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
