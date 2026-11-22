import Link from "next/link";
import type { Produto } from "@/lib/catalogo";
import { formatarPreco } from "@/lib/format";
import { ProdutoImagem } from "./produto-imagem";
import { SeloOrigem } from "./selo-origem";

export function ProdutoCard({ produto }: { produto: Produto }) {
  return (
    <Link href={`/produtos/${produto.handle}`} className="group block">
      <div className="relative">
        <ProdutoImagem produto={produto} className="transition group-hover:opacity-90" />
        {produto.novidade && (
          <span className="absolute top-2 left-2 bg-creme px-2 py-0.5 text-[0.65rem] tracking-widest uppercase">
            Novidade
          </span>
        )}
      </div>
      <div className="mt-2 space-y-1">
        <h3 className="text-sm leading-snug">{produto.titulo}</h3>
        <p className="font-medium">{formatarPreco(produto.preco)}</p>
        <div className="flex flex-wrap items-center gap-2">
          {produto.cores.length > 1 && (
            <span className="flex gap-1" aria-label={`${produto.cores.length} cores`}>
              {produto.cores.slice(0, 5).map((c) => (
                <span
                  key={c.nome}
                  className="size-3 rounded-full border border-tinta/15"
                  style={{ background: c.hex }}
                />
              ))}
            </span>
          )}
          <SeloOrigem produto={produto} compacto />
        </div>
      </div>
    </Link>
  );
}
