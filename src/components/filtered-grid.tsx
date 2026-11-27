"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { ehTipo, secoesDe } from "@/lib/catalogo/secoes";
import type { Produto, TipoPeca } from "@/lib/catalogo/tipos";
import { contact, external, whatsappLink } from "@/lib/site";
import { buttonClasses } from "./button-link";
import { FilterIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { ProductCard } from "./product-card";
import { SectionCircle } from "./section-circle";

// A seção escolhida fica no endereço (?secao=conjunto), para o link poder ser compartilhado.
const EVENTO_SECAO = "velluto:secao";

function assinarUrl(avisar: () => void) {
  window.addEventListener("popstate", avisar);
  window.addEventListener(EVENTO_SECAO, avisar);
  return () => {
    window.removeEventListener("popstate", avisar);
    window.removeEventListener(EVENTO_SECAO, avisar);
  };
}

const secaoDaUrl = () => new URLSearchParams(window.location.search).get("secao");

function trocarSecaoNaUrl(tipo: TipoPeca | null) {
  const url = new URL(window.location.href);
  if (tipo) url.searchParams.set("secao", tipo);
  else url.searchParams.delete("secao");
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(EVENTO_SECAO));
}

type Ordem = "destaques" | "menor" | "maior";

const FAIXAS = [
  { id: "ate-100", label: "até R$ 100", test: (v: number) => v <= 100 },
  { id: "100-150", label: "R$ 100 a R$ 150", test: (v: number) => v > 100 && v <= 150 },
  { id: "acima-150", label: "acima de R$ 150", test: (v: number) => v > 150 },
];

const unique = <T,>(list: T[]) => [...new Set(list)];

/** Vitrine da coleção: seções em círculos (Conjuntos, Sutiãs...) e filtros de tamanho, cor, preço e entrega. */
export function FilteredGrid({ produtos }: { produtos: Produto[] }) {
  const [tamanho, setTamanho] = useState<string | null>(null);
  const [cor, setCor] = useState<string | null>(null);
  const [faixa, setFaixa] = useState<string | null>(null);
  const [soPronta, setSoPronta] = useState(false);
  const [ordem, setOrdem] = useState<Ordem>("destaques");
  const [aberto, setAberto] = useState(false);

  const secoes = useMemo(() => secoesDe(produtos), [produtos]);
  const naUrl = useSyncExternalStore(assinarUrl, secaoDaUrl, () => null);
  const tipo = ehTipo(naUrl) && secoes.some((s) => s.tipo === naUrl) ? naUrl : null;

  const opcoes = useMemo(() => {
    const cores = produtos.flatMap((p) => p.cores);
    return {
      tamanhos: unique(produtos.flatMap((p) => p.tamanhos)),
      cores: unique(cores.map((c) => c.nome)).map((nome) => cores.find((c) => c.nome === nome)!),
    };
  }, [produtos]);

  const visiveis = useMemo(() => {
    const lista = produtos.filter((p) => {
      if (tamanho && !p.variantes.some((v) => v.tamanho === tamanho && v.disponivel)) return false;
      if (cor && !p.cores.some((c) => c.nome === cor)) return false;
      if (tipo && p.tipo !== tipo) return false;
      if (faixa && !FAIXAS.find((f) => f.id === faixa)!.test(p.preco)) return false;
      if (soPronta && p.origem !== "estoque") return false;
      return true;
    });
    if (ordem === "menor") return [...lista].sort((a, b) => a.preco - b.preco);
    if (ordem === "maior") return [...lista].sort((a, b) => b.preco - a.preco);
    return lista;
  }, [produtos, tamanho, cor, tipo, faixa, soPronta, ordem]);

  const ativos = [tamanho, cor, tipo, faixa].filter(Boolean).length + (soPronta ? 1 : 0);
  const limpar = () => {
    setTamanho(null);
    setCor(null);
    trocarSecaoNaUrl(null);
    setFaixa(null);
    setSoPronta(false);
  };
  const toggle = (value: string, current: string | null, set: (v: string | null) => void) =>
    set(current === value ? null : value);

  if (produtos.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <p className="font-serif text-3xl text-wine-800 italic">novidades chegando em breve</p>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/70">
          Estamos preparando as peças desta coleção. Enquanto isso, chame a gente no WhatsApp ou veja as novidades no
          Instagram.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={whatsappLink()} {...external} className={buttonClasses("wine")}>
            <WhatsAppIcon className="size-4" /> falar no WhatsApp
          </a>
          <a href={contact.instagramUrl} {...external} className={buttonClasses("outline-wine")}>
            <InstagramIcon className="size-4" /> {contact.instagramHandle}
          </a>
        </div>
      </div>
    );
  }

  const fotoGeral = produtos.find((p) => p.imagens[0])?.imagens[0];
  const contagem = (n: number) => `${n} ${n === 1 ? "peça" : "peças"}`;

  return (
    <div>
      {secoes.length > 1 && (
        <nav aria-label="Seções" className="-mx-4 mb-4 md:mx-0">
          <ul className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-3 md:flex-wrap md:justify-center md:gap-6 md:px-0">
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => trocarSecaoNaUrl(null)}
                aria-pressed={!tipo}
                className="group flex flex-col items-center"
              >
                <SectionCircle titulo="Todas" imagem={fotoGeral} ativo={!tipo} detalhe={contagem(produtos.length)} />
              </button>
            </li>
            {secoes.map((s) => (
              <li key={s.tipo} className="shrink-0">
                <button
                  type="button"
                  onClick={() => trocarSecaoNaUrl(tipo === s.tipo ? null : s.tipo)}
                  aria-pressed={tipo === s.tipo}
                  className="group flex flex-col items-center"
                >
                  <SectionCircle titulo={s.titulo} imagem={s.imagem} ativo={tipo === s.tipo} detalhe={contagem(s.total)} />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="flex items-center justify-between gap-3 border-y border-wine-900/10 py-3">
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-controls="filtros"
          className="inline-flex h-11 items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-wine-700"
        >
          <FilterIcon className="size-5" />
          filtrar{ativos > 0 ? ` (${ativos})` : ""}
        </button>
        <label className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.22em] text-ink/70">
          <span className="sr-only sm:not-sr-only">ordenar</span>
          <select
            value={ordem}
            onChange={(e) => setOrdem(e.target.value as Ordem)}
            className="h-11 rounded-full border border-wine-900/15 bg-ivory px-4 text-sm normal-case tracking-normal text-ink"
          >
            <option value="destaques">Destaques</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
          </select>
        </label>
      </div>

      {aberto && (
        <div id="filtros" className="space-y-6 border-b border-wine-900/10 py-6">
          <Group title="tamanho">
            {opcoes.tamanhos.map((t) => (
              <Chip key={t} active={tamanho === t} onClick={() => toggle(t, tamanho, setTamanho)}>
                {t}
              </Chip>
            ))}
          </Group>
          <Group title="cor">
            {opcoes.cores.map((c) => (
              <Chip key={c.nome} active={cor === c.nome} onClick={() => toggle(c.nome, cor, setCor)}>
                <span
                  className="mr-2 inline-block size-3.5 rounded-full align-[-2px] ring-1 ring-ink/15"
                  style={{ background: c.hex }}
                />
                {c.nome}
              </Chip>
            ))}
          </Group>
          <Group title="preço">
            {FAIXAS.map((f) => (
              <Chip key={f.id} active={faixa === f.id} onClick={() => toggle(f.id, faixa, setFaixa)}>
                {f.label}
              </Chip>
            ))}
          </Group>
          <Group title="entrega">
            <Chip active={soPronta} onClick={() => setSoPronta((v) => !v)}>
              só pronta entrega
            </Chip>
          </Group>
          {ativos > 0 && (
            <button
              type="button"
              onClick={limpar}
              className="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-wine-700 underline underline-offset-4"
            >
              limpar filtros
            </button>
          )}
        </div>
      )}

      <p className="mt-5 text-[0.66rem] uppercase tracking-[0.22em] text-ink/60" aria-live="polite">
        {visiveis.length} {visiveis.length === 1 ? "peça" : "peças"}
      </p>

      {visiveis.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl text-wine-800 italic">nenhuma peça com esses filtros.</p>
          <button
            type="button"
            onClick={limpar}
            className="mt-4 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-wine-700 underline underline-offset-4"
          >
            limpar filtros
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-14">
          {visiveis.map((p, index) => (
            <ProductCard key={p.handle} produto={p} delay={(index % 3) * 130} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-10 min-w-11 rounded-full border px-4 text-sm transition-colors ${
        active
          ? "border-wine-700 bg-wine-700 text-ivory"
          : "border-wine-900/15 bg-ivory text-ink hover:border-wine-700/60"
      }`}
    >
      {children}
    </button>
  );
}
