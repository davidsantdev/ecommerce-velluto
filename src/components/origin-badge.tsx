import type { Produto } from "@/lib/catalogo/tipos";
import { intervaloDias } from "@/lib/format";
import { site } from "@/lib/site";
import { BoxIcon } from "./icons";

/** Pronta entrega (estoque nosso) ou sob encomenda do fornecedor, com o prazo de postagem. */
export function OriginBadge({ produto, compact = false }: { produto: Produto; compact?: boolean }) {
  const pronta = produto.origem === "estoque";
  const prazo = pronta ? site.preparoDias : (produto.prazoFornecedor ?? { min: 3, max: 7 });

  if (compact) {
    return (
      <span
        className={`text-[0.6rem] uppercase tracking-[0.2em] ${pronta ? "text-wine-700" : "text-ink/60"}`}
      >
        {pronta ? "pronta entrega" : `envio em ${prazo.min}–${prazo.max} dias`}
      </span>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-wine-900/10 bg-cream/60 px-4 py-3">
      <BoxIcon className="mt-0.5 size-8 shrink-0 text-wine-700" />
      <p className="text-sm leading-relaxed text-ink/80">
        {pronta ? (
          <>
            <span className="font-medium text-wine-800">Pronta entrega.</span> Postamos em até{" "}
            {intervaloDias(prazo.min, prazo.max)}, mais o prazo do frete.
          </>
        ) : (
          <>
            <span className="font-medium text-wine-800">Sob encomenda.</span> O fornecedor posta em{" "}
            {intervaloDias(prazo.min, prazo.max)}, mais o prazo do frete.
          </>
        )}
      </p>
    </div>
  );
}
