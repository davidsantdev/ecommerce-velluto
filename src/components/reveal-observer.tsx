"use client";

import { useEffect } from "react";

/**
 * Marca `data-revealed` em cada `[data-reveal]` quando ele entra na tela.
 * Na loja as páginas trocam sem recarregar (e os filtros trocam a vitrine), então
 * também vigia o que aparece depois e passa a observar os elementos novos.
 * Como rede de segurança, ao rolar revela o que já estiver na tela: nenhuma peça
 * pode ficar invisível por causa de animação.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-reveal-ready", "");

    const show = (el: Element) => el.setAttribute("data-revealed", "");
    const pending = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])");

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                show(entry.target);
                observer?.unobserve(entry.target);
              }
            },
            { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
          )
        : null;

    const watched = new WeakSet<Element>();
    const scan = () => {
      pending().forEach((el) => {
        if (!observer) return show(el);
        if (watched.has(el)) return;
        watched.add(el);
        observer.observe(el);
      });
    };

    const revealInView = () => {
      const limit = window.innerHeight * 0.92;
      pending().forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.top < limit && r.bottom > 0) show(el);
      });
    };

    // Junta várias chamadas seguidas numa só, no próximo quadro.
    const throttled = (task: () => void) => {
      let frame = 0;
      const run = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          task();
        });
      };
      return Object.assign(run, { cancel: () => cancelAnimationFrame(frame) });
    };

    scan();
    const onMutation = throttled(scan);
    const mutations = new MutationObserver(onMutation);
    mutations.observe(document.body, { childList: true, subtree: true });
    const onScroll = throttled(revealInView);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      onMutation.cancel();
      onScroll.cancel();
      mutations.disconnect();
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
