"use client";

import { useMemo, useState } from "react";
import type { Produto } from "@/lib/catalogo/tipos";
import { nomesTipo } from "@/lib/catalogo/nomes";
import { ProdutoCard } from "./produto-card";

type Ordem = "relevancia" | "menor" | "maior";

const FAIXAS = [
  { id: "ate-100", rotulo: "Até R$ 100", testa: (v: number) => v <= 100 },
  { id: "100-150", rotulo: "R$ 100 a R$ 150", testa: (v: number) => v > 100 && v <= 150 },
  { id: "acima-150", rotulo: "Acima de R$ 150", testa: (v: number) => v > 150 },
];

function unicos<T>(lista: T[]) {
  return [...new Set(lista)];
}

export function VitrineFiltrada({ produtos }: { produtos: Produto[] }) {
  const [tamanho, setTamanho] = useState<string | null>(null);
  const [cor, setCor] = useState<string | null>(null);
  const [tipo, setTipo] = useState<string | null>(null);
  const [faixa, setFaixa] = useState<string | null>(null);
  const [soPronta, setSoPronta] = useState(false);
  const [ordem, setOrdem] = useState<Ordem>("relevancia");
  const [abertos, setAbertos] = useState(false);

  const opcoes = useMemo(
    () => ({
      tamanhos: unicos(produtos.flatMap((p) => p.tamanhos)),
      cores: unicos(produtos.flatMap((p) => p.cores.map((c) => c.nome))).map(
        (nome) => produtos.flatMap((p) => p.cores).find((c) => c.nome === nome)!,
      ),
      tipos: unicos(produtos.map((p) => p.tipo)),
    }),
    [produtos],
  );

  const visiveis = useMemo(() => {
    const lista = produtos.filter((p) => {
      if (tamanho && !p.variantes.some((v) => v.tamanho === tamanho && v.disponivel)) return false;
      if (cor && !p.cores.some((c) => c.nome === cor)) return false;
      if (tipo && p.tipo !== tipo) return false;
      if (faixa && !FAIXAS.find((f) => f.id === faixa)!.testa(p.preco)) return false;
      if (soPronta && p.origem !== "estoque") return false;
      return true;
    });
    if (ordem === "menor") return [...lista].sort((a, b) => a.preco - b.preco);
    if (ordem === "maior") return [...lista].sort((a, b) => b.preco - a.preco);
    return lista;
  }, [produtos, tamanho, cor, tipo, faixa, soPronta, ordem]);

  const ativos = [tamanho, cor, tipo, faixa].filter(Boolean).length + (soPronta ? 1 : 0);

  function limpar() {
    setTamanho(null);
    setCor(null);
    setTipo(null);
    setFaixa(null);
    setSoPronta(false);
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-3 border-y border-linha py-3">
        <button
          type="button"
          onClick={() => setAbertos((v) => !v)}
          aria-expanded={abertos}
          className="h-10 text-sm tracking-wide underline-offset-4 hover:underline"
        >
          Filtrar{ativos > 0 ? ` (${ativos})` : ""}
        </button>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only sm:not-sr-only">Ordenar</span>
          <select
            value={ordem}
            onChange={(e) => setOrdem(e.target.value as Ordem)}
            className="h-10 border border-linha bg-transparent px-2"
          >
            <option value="relevancia">Destaques</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
          </select>
        </label>
      </div>

      {abertos && (
        <div className="space-y-5 border-b border-linha py-5">
          <Grupo titulo="Tamanho">
            {opcoes.tamanhos.map((t) => (
              <Chip key={t} ativo={tamanho === t} onClick={() => setTamanho(tamanho === t ? null : t)}>
                {t}
              </Chip>
            ))}
          </Grupo>
          <Grupo titulo="Cor">
            {opcoes.cores.map((c) => (
              <Chip key={c.nome} ativo={cor === c.nome} onClick={() => setCor(cor === c.nome ? null : c.nome)}>
                <span className="mr-1.5 inline-block size-3 rounded-full border border-tinta/15 align-[-1px]" style={{ background: c.hex }} />
                {c.nome}
              </Chip>
            ))}
          </Grupo>
          {opcoes.tipos.length > 1 && (
            <Grupo titulo="Tipo">
              {opcoes.tipos.map((t) => (
                <Chip key={t} ativo={tipo === t} onClick={() => setTipo(tipo === t ? null : t)}>
                  {nomesTipo[t]}
                </Chip>
              ))}
            </Grupo>
          )}
          <Grupo titulo="Preço">
            {FAIXAS.map((f) => (
              <Chip key={f.id} ativo={faixa === f.id} onClick={() => setFaixa(faixa === f.id ? null : f.id)}>
                {f.rotulo}
              </Chip>
            ))}
          </Grupo>
          <Grupo titulo="Entrega">
            <Chip ativo={soPronta} onClick={() => setSoPronta((v) => !v)}>
              Só pronta entrega
            </Chip>
          </Grupo>
          {ativos > 0 && (
            <button type="button" onClick={limpar} className="text-sm text-vinho underline underline-offset-4">
              Limpar filtros
            </button>
          )}
        </div>
      )}

      <p className="mt-4 text-sm text-suave">
        {visiveis.length} {visiveis.length === 1 ? "peça" : "peças"}
      </p>
      {visiveis.length === 0 ? (
        <p className="py-16 text-center text-suave">
          Nenhuma peça com esses filtros.{" "}
          <button type="button" onClick={limpar} className="text-vinho underline">
            Limpar filtros
          </button>
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {visiveis.map((p) => (
            <li key={p.handle}>
              <ProdutoCard produto={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs tracking-widest text-suave uppercase">{titulo}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`h-10 min-w-10 border px-3 text-sm ${ativo ? "border-vinho bg-vinho text-creme" : "border-linha bg-white/50 hover:border-tinta/40"}`}
    >
      {children}
    </button>
  );
}
