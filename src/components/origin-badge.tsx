import type { Produto } from "@/lib/catalogo/tipos";
import { intervaloDias } from "@/lib/format";
import { avisoImpostoImportado, prazoInternacional } from "@/lib/frete/estimativa";
import { loja } from "@/lib/loja";
import { BoxIcon, TruckIcon } from "./icons";

/** Pronta entrega (estoque nosso), sob encomenda do fornecedor ou importada, com o prazo. */
export function OriginBadge({ produto, compact = false }: { produto: Produto; compact?: boolean }) {
  if (produto.origem === "internacional") {
    const chega = prazoInternacional(produto.prazoFornecedor);
    if (compact) {
      return <span className="text-[0.6rem] uppercase tracking-[0.2em] text-ink/60">envio internacional</span>;
    }
    const imposto = avisoImpostoImportado();
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-wine-900/10 bg-cream/60 px-4 py-3">
        <TruckIcon className="mt-0.5 size-8 shrink-0 text-wine-700" />
        <p className="text-sm leading-relaxed text-ink/80">
          <span className="font-medium text-wine-800">Envio internacional.</span> Esta peça vem direto do nosso parceiro
          no exterior e chega em {intervaloDias(chega.min, chega.max)}, com rastreio.
          {imposto && <> {imposto}</>}
        </p>
      </div>
    );
  }

  const pronta = produto.origem === "estoque";
  const prazo = pronta ? loja.preparoDias : (produto.prazoFornecedor ?? loja.prazoFornecedorPadrao);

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
