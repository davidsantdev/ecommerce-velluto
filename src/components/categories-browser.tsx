"use client";

import Link from "next/link";
import { useId, useState } from "react";

import type { Colecao, Departamento } from "@/lib/catalogo";
import { ArrowRightIcon } from "./icons";
import { SectionCircle } from "./section-circle";

type Props = { departamentos: Departamento[]; ocasioes: Colecao[] };

const contagem = (n: number) => `${n} ${n === 1 ? "peça" : "peças"}`;

/**
 * Página de categorias: à esquerda a lista de categorias, à direita as seções da escolhida, em círculos.
 * No celular as duas colunas ficam lado a lado, como nos apps de compra.
 */
export function CategoriesBrowser({ departamentos, ocasioes }: Props) {
  const abas = [
    ...departamentos.map((d) => ({ id: d.colecao.handle, titulo: d.colecao.titulo })),
    ...(ocasioes.length ? [{ id: "ocasioes", titulo: "Para cada momento" }] : []),
  ];
  const [ativa, setAtiva] = useState(abas[0]?.id ?? "");
  const id = useId();
  const dep = departamentos.find((d) => d.colecao.handle === ativa);

  return (
    <div className="-mx-4 grid min-h-[28rem] grid-cols-[6.75rem_1fr] overflow-hidden border-y border-wine-900/10 md:mx-0 md:grid-cols-[13rem_1fr] md:rounded-3xl md:border">
      <div role="tablist" aria-orientation="vertical" aria-label="Categorias" className="bg-cream/70">
        {abas.map((aba) => {
          const selecionada = aba.id === ativa;
          return (
            <button
              key={aba.id}
              type="button"
              role="tab"
              id={`${id}-tab-${aba.id}`}
              aria-selected={selecionada}
              aria-controls={`${id}-painel`}
              onClick={() => setAtiva(aba.id)}
              className={`block w-full border-l-2 px-3 py-4 text-left text-[0.8rem] leading-snug transition-colors md:px-5 md:text-sm ${
                selecionada
                  ? "border-wine-700 bg-ivory font-medium text-wine-800"
                  : "border-transparent text-ink/70 hover:text-wine-700"
              }`}
            >
              {aba.titulo}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${id}-painel`}
        aria-labelledby={`${id}-tab-${ativa}`}
        className="min-w-0 bg-ivory p-4 md:p-7"
      >
        {dep ? (
          <>
            <Cabecalho titulo={dep.colecao.titulo} href={`/colecoes/${dep.colecao.handle}`} />
            {dep.secoes.length > 0 ? (
              <ul className="mt-5 grid grid-cols-2 gap-x-2 gap-y-6 min-[400px]:grid-cols-3 lg:grid-cols-5">
                <Item
                  href={`/colecoes/${dep.colecao.handle}`}
                  titulo="Ver tudo"
                  imagem={dep.colecao.imagem ?? dep.secoes[0]?.imagem}
                  detalhe={contagem(dep.total)}
                />
                {dep.secoes.map((s) => (
                  <Item
                    key={s.tipo}
                    href={`/colecoes/${dep.colecao.handle}?secao=${s.tipo}`}
                    titulo={s.titulo}
                    imagem={s.imagem}
                    detalhe={contagem(s.total)}
                  />
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-ink/70">Peças chegando em breve.</p>
            )}
          </>
        ) : (
          <>
            <Cabecalho titulo="Para cada momento" />
            <ul className="mt-5 grid grid-cols-2 gap-x-2 gap-y-6 min-[400px]:grid-cols-3 lg:grid-cols-5">
              {ocasioes.map((o) => (
                <Item key={o.handle} href={`/colecoes/${o.handle}`} titulo={o.titulo} imagem={o.imagem} />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

function Cabecalho({ titulo, href }: { titulo: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="font-serif text-2xl text-wine-800 md:text-3xl">{titulo}</h2>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-wine-700"
        >
          ver tudo <ArrowRightIcon className="size-3" />
        </Link>
      )}
    </div>
  );
}

function Item({ href, ...circulo }: { href: string } & React.ComponentProps<typeof SectionCircle>) {
  return (
    <li>
      <Link href={href} className="group flex flex-col items-center">
        <SectionCircle {...circulo} />
      </Link>
    </li>
  );
}
