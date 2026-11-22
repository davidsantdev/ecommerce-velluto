// Imagem provisória (até termos as fotos reais vindas da Shopify).
// Usa a cor da peça num fundo creme, no espírito das fotos do site atual.
import { nomesTipo } from "@/lib/catalogo/nomes";
import type { Produto } from "@/lib/catalogo/tipos";

type Props = {
  produto: Produto;
  corHex?: string;
  angulo?: number;
  className?: string;
};

export function ProdutoImagem({ produto, corHex, angulo = 0, className = "" }: Props) {
  const cor = corHex ?? produto.cores[0]?.hex ?? "#5c1a2b";
  const posicoes = ["30% 25%", "70% 35%", "50% 80%"];
  return (
    <div
      role="img"
      aria-label={`${produto.titulo} (imagem ilustrativa)`}
      className={`relative aspect-[3/4] overflow-hidden bg-creme-escuro ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at ${posicoes[angulo % posicoes.length]}, ${cor}55, transparent 60%), radial-gradient(circle at 80% 90%, ${cor}33, transparent 55%)`,
      }}
    >
      <div className="absolute inset-0 grid place-items-center p-6 text-center">
        <div>
          <span
            className="mx-auto block size-20 rounded-full border border-white/60 shadow-inner"
            style={{ background: cor }}
          />
          <span className="mt-4 block font-serif text-lg text-tinta/70 italic">
            {nomesTipo[produto.tipo]}
          </span>
        </div>
      </div>
      <span className="absolute right-3 bottom-3 rounded-sm bg-creme/80 px-1.5 py-0.5 font-serif text-[0.6rem] tracking-[0.25em] text-tinta/60 uppercase">
        Velluto
      </span>
    </div>
  );
}
