import type { Produto } from "@/lib/catalogo";
import { intervaloDias } from "@/lib/format";
import { site } from "@/lib/site";

/** Mostra se a peça é pronta entrega (estoque nosso) ou sai do fornecedor, com o prazo de postagem. */
export function SeloOrigem({ produto, compacto = false }: { produto: Produto; compacto?: boolean }) {
  if (produto.origem === "estoque") {
    return compacto ? (
      <span className="text-[0.7rem] text-vinho">Pronta entrega</span>
    ) : (
      <p className="text-sm">
        <span className="font-medium text-vinho">Pronta entrega.</span> Postamos em até{" "}
        {intervaloDias(site.preparoDias.min, site.preparoDias.max)}, mais o prazo do frete.
      </p>
    );
  }
  const prazo = produto.prazoFornecedor ?? { min: 3, max: 7 };
  return compacto ? (
    <span className="text-[0.7rem] text-suave">Envio em {prazo.min}–{prazo.max} dias</span>
  ) : (
    <p className="text-sm">
      <span className="font-medium">Sob encomenda do fornecedor.</span> Sai em{" "}
      {intervaloDias(prazo.min, prazo.max)}, mais o prazo do frete.
    </p>
  );
}
