"use client";

import { useId, useMemo } from "react";

import { formatarPreco } from "@/lib/format";
import { mascararCep, nomesUF } from "@/lib/frete/cep";
import { dataCurta, hojeEmBelem, somarDias } from "@/lib/frete/datas";
import {
  avisoImpostoImportado,
  estimarEntrega,
  type Chegada,
  type Estimativa,
  type ItemPrazo,
} from "@/lib/frete/estimativa";
import { useHidratado } from "@/lib/local";
import { useEntrega } from "@/lib/sacola";
import { CalendarIcon, PinIcon } from "./icons";

const SELO: Record<Chegada, { texto: string; classe: string }> = {
  sim: { texto: "chega a tempo", classe: "bg-[#e3efe3] text-[#2f5d34]" },
  talvez: { texto: "no limite", classe: "bg-[#f6ecd6] text-[#7a5413]" },
  nao: { texto: "não chega a tempo", classe: "bg-[#f6e0e0] text-[#8e1426]" },
};

/** Opções de entrega para o CEP guardado (prazo estimado e frete pela tabela da região). */
export function useEstimativa(
  itens: ItemPrazo[],
  { freteGratis = false }: { freteGratis?: boolean } = {},
): Estimativa | null {
  const [entrega] = useEntrega();
  const hidratado = useHidratado();
  const chave = itens.map((i) => `${i.origem}${i.prazoFornecedor?.min ?? ""}${i.prazoFornecedor?.max ?? ""}`).join(",");
  return useMemo(
    () =>
      hidratado && entrega.cep
        ? estimarEntrega({
            cep: entrega.cep,
            itens,
            dataDesejada: entrega.dataDesejada || undefined,
            freteGratis,
          })
        : null,
    // `chave` resume os itens; recalcular só quando mudam de verdade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hidratado, entrega.cep, entrega.dataDesejada, chave, freteGratis],
  );
}

type Props = {
  itens: ItemPrazo[];
  freteGratis?: boolean;
  /** Texto sobre o valor do frete, que muda se o pagamento é pelo site ou pelo WhatsApp. */
  notaValor: string;
  titulo?: string;
};

/** "Quando você precisa receber?": CEP + data, e quais entregas chegam a tempo. */
export function DeliveryEstimator({
  itens,
  freteGratis,
  notaValor,
  titulo = "Quando você precisa receber?",
}: Props) {
  const [entrega, definirEntrega] = useEntrega();
  const hidratado = useHidratado();
  const estimativa = useEstimativa(itens, { freteGratis });
  const temPreco = estimativa?.opcoes.some((o) => o.preco !== undefined);
  const idCep = useId();
  const idData = useId();
  const hoje = hidratado ? hojeEmBelem() : undefined;
  const cepIncompleto = entrega.cep.length > 0 && entrega.cep.length < 8;

  return (
    <div className="rounded-2xl border border-wine-900/10 bg-cream/50 p-4">
      <p className="flex items-center gap-2 font-serif text-lg text-wine-800">
        <CalendarIcon className="size-5 text-wine-700" />
        {titulo}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label htmlFor={idCep} className="block">
          <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">seu CEP</span>
          <span className="relative block">
            <PinIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-wine-700/70" />
            <input
              id={idCep}
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              value={mascararCep(entrega.cep)}
              onChange={(e) => definirEntrega({ ...entrega, cep: e.target.value.replace(/\D/g, "").slice(0, 8) })}
              className="h-11 w-full rounded-full border border-wine-900/20 bg-ivory pr-3 pl-9 text-base outline-none focus:border-wine-700"
            />
          </span>
        </label>
        <label htmlFor={idData} className="block">
          <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">preciso até</span>
          <input
            id={idData}
            type="date"
            min={hoje ? somarDias(hoje, 1) : undefined}
            value={entrega.dataDesejada}
            onChange={(e) => definirEntrega({ ...entrega, dataDesejada: e.target.value })}
            className="h-11 w-full rounded-full border border-wine-900/20 bg-ivory px-3 text-base outline-none focus:border-wine-700"
          />
        </label>
      </div>

      {cepIncompleto && <p className="mt-3 text-xs text-ink/60">Digite os 8 números do CEP.</p>}
      {entrega.cep.length === 8 && !estimativa && hidratado && (
        <p className="mt-3 text-sm text-wine-700">Não reconhecemos esse CEP. Confira os números?</p>
      )}

      {estimativa && (
        <div className="mt-4 space-y-2" aria-live="polite">
          <p className="text-xs text-ink/60">
            Entrega para {estimativa.cidadeRegiao ?? nomesUF[estimativa.uf]}
          </p>
          <ul className="space-y-2">
            {estimativa.opcoes.map((opcao) => (
              <li key={opcao.id} className="rounded-xl bg-ivory px-3 py-2.5 ring-1 ring-wine-900/10">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="text-sm font-medium text-ink">
                    {opcao.nome}
                    {opcao.preco !== undefined && (
                      <span className="ml-2 font-normal text-wine-700">
                        {opcao.preco === 0 ? "grátis" : formatarPreco(opcao.preco)}
                      </span>
                    )}
                  </span>
                  {opcao.chega && (
                    <span className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-medium ${SELO[opcao.chega].classe}`}>
                      {SELO[opcao.chega].texto}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-ink/65">
                  {opcao.dataMin === opcao.dataMax
                    ? `receba ${dataCurta(opcao.dataMin)}`
                    : `receba entre ${dataCurta(opcao.dataMin)} e ${dataCurta(opcao.dataMax)}`}{" "}
                  · {opcao.detalhe}
                </p>
              </li>
            ))}
          </ul>
          {estimativa.misto && (
            <p className="text-xs leading-relaxed text-ink/65">
              {estimativa.temInternacional ? "Peças importadas e sob encomenda" : "Peças sob encomenda"} saem direto do
              fornecedor, em outro pacote. O prazo acima já considera a que chega por último.
            </p>
          )}
          {estimativa.temInternacional && avisoImpostoImportado() && (
            <p className="text-xs leading-relaxed text-ink/65">{avisoImpostoImportado()}</p>
          )}
          {entrega.dataDesejada && estimativa.opcoes.every((o) => o.chega === "nao") && (
            <p className="text-xs leading-relaxed text-wine-700">
              Para essa data está apertado. Chame a gente no WhatsApp que a gente vê o que dá para fazer.
            </p>
          )}
          <p className="text-[0.7rem] leading-relaxed text-ink/55">
            {temPreco
              ? `Frete fixo para ${estimativa.regiaoFrete ?? "a sua região"}. Prazos estimados em dias úteis.`
              : `Prazos estimados em dias úteis. ${notaValor}`}
          </p>
        </div>
      )}
    </div>
  );
}
