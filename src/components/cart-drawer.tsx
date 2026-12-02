"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";

import { iniciarCheckout } from "@/app/actions/checkout";
import { reservarItensAction } from "@/app/actions/listas";
import type { Sugestao } from "@/app/api/sugestoes/route";
import { formatarPreco } from "@/lib/format";
import { dataLonga } from "@/lib/frete/datas";
import { mascararCep } from "@/lib/frete/cep";
import { prazoInternacional } from "@/lib/frete/estimativa";
import { loja } from "@/lib/loja";
import { atributosDeOrigem, novoEventoId, rastrear } from "@/lib/medicao";
import { mensagemDoPedido } from "@/lib/pedido-whatsapp";
import { fecharSacola, useEntrega, useSacola, useSacolaAberta, type LinhaSacola } from "@/lib/sacola";
import { contact, external, whatsappLink } from "@/lib/site";
import { buttonClasses } from "./button-link";
import { DeliveryEstimator, useEstimativa } from "./delivery-estimator";
import { Emblem } from "./emblem";
import { ArrowRightIcon, CheckIcon, HeartIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from "./icons";
import { Modal } from "./modal";

export type ModoCheckout = "shopify" | "whatsapp";

/** Sacola lateral: peças, frete grátis, presente, prazo e finalização (site ou WhatsApp). */
export function CartDrawer({ modo }: { modo: ModoCheckout }) {
  const aberto = useSacolaAberta();
  const carrinho = useSacola();
  const { sacola, quantidade, subtotal } = carrinho;
  const [entrega] = useEntrega();
  const itensPrazo = sacola.linhas.map((l) => ({ origem: l.origem, prazoFornecedor: l.prazoFornecedor }));
  const freteGratis = loja.freteGratis.ativo && subtotal >= loja.freteGratis.aPartirDe;
  const estimativa = useEstimativa(itensPrazo, { freteGratis });
  const [etapa, setEtapa] = useState<"sacola" | "whatsapp" | "enviado">("sacola");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const local = estimativa?.atendimentoLocal ?? false;
  const preferirWhatsapp = modo === "whatsapp" || local;
  const envio = estimativa?.opcoes.find((o) => o.id === "economica");
  const notaFrete = freteGratis
    ? "frete grátis ✨"
    : estimativa?.opcoes.some((o) => o.id === "retirada")
      ? "retirada grátis ou entrega na cidade"
      : envio?.preco !== undefined
        ? `+ frete ${formatarPreco(envio.preco)} para ${estimativa?.regiaoFrete ?? "a sua região"}`
        : modo === "shopify"
          ? "frete pela tabela da sua região, no pagamento"
          : "informe o CEP aqui embaixo para ver o frete";

  const fechar = () => {
    fecharSacola();
    setEtapa("sacola");
    setErro("");
  };

  async function pagarNoSite() {
    setCarregando(true);
    setErro("");
    const eventoId = novoEventoId();
    const atributos = [...atributosDoPedido(sacola, entrega.dataDesejada, entrega.cep), ...atributosDeOrigem()];
    atributos.push({ chave: "_event_id", valor: eventoId });
    const resposta = await iniciarCheckout({
      linhas: sacola.linhas.map((l) => ({
        varianteId: l.varianteId,
        quantidade: l.quantidade,
        lista: l.lista ? { id: l.lista.id, itemId: l.lista.itemId } : undefined,
      })),
      atributos,
      nota: sacola.presente && sacola.bilhete ? `Bilhete: ${sacola.bilhete}` : undefined,
    });
    if ("url" in resposta) {
      rastrear(
        "InitiateCheckout",
        { value: subtotal, currency: "BRL", num_items: quantidade, content_ids: sacola.linhas.map((l) => l.varianteId) },
        eventoId,
      );
      window.location.href = resposta.url;
      return;
    }
    setErro(resposta.erro);
    setCarregando(false);
  }

  const titulo = etapa === "whatsapp" ? "finalizar pelo WhatsApp" : `sua sacola${quantidade ? ` (${quantidade})` : ""}`;

  return (
    <Modal
      open={aberto}
      onClose={fechar}
      title={titulo}
      variant="drawer"
      footer={
        sacola.linhas.length > 0 && etapa === "sacola" ? (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[0.66rem] uppercase tracking-[0.22em] text-ink/70">subtotal</span>
              <span className="font-serif text-2xl text-wine-800">{formatarPreco(subtotal)}</span>
            </div>
            <p className="-mt-2 text-right text-xs text-ink/60">{notaFrete}</p>
            {erro && (
              <p role="alert" className="text-sm text-wine-700">
                {erro}
              </p>
            )}
            {modo === "shopify" && !local && (
              <button
                type="button"
                onClick={pagarNoSite}
                disabled={carregando}
                className={buttonClasses("wine", "h-12 w-full py-0 disabled:opacity-60")}
              >
                {carregando ? "abrindo o pagamento…" : "finalizar compra"}
                {!carregando && <ArrowRightIcon className="size-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setEtapa("whatsapp")}
              className={buttonClasses(preferirWhatsapp ? "wine" : "outline-wine", "h-12 w-full py-0")}
            >
              <WhatsAppIcon className="size-4" />
              {local ? `sou de ${estimativa?.cidadeRegiao}: pedir pelo WhatsApp` : "finalizar pelo WhatsApp"}
            </button>
            {modo === "shopify" && local && (
              <button
                type="button"
                onClick={pagarNoSite}
                disabled={carregando}
                className="w-full text-center text-[0.66rem] uppercase tracking-[0.22em] text-wine-700 underline underline-offset-4"
              >
                {carregando ? "abrindo o pagamento…" : "prefiro pagar pelo site"}
              </button>
            )}
          </div>
        ) : undefined
      }
    >
      {sacola.linhas.length === 0 && etapa !== "enviado" ? (
        <SacolaVazia onClose={fechar} />
      ) : etapa === "whatsapp" ? (
        <FinalizarWhatsapp
          onVoltar={() => setEtapa("sacola")}
          onEnviado={() => setEtapa("enviado")}
          freteGratis={freteGratis}
        />
      ) : etapa === "enviado" ? (
        <PedidoEnviado
          onEsvaziar={() => {
            carrinho.esvaziar();
            fechar();
          }}
          onVoltar={() => setEtapa("sacola")}
        />
      ) : (
        <div className="space-y-6">
          <BarraFreteGratis subtotal={subtotal} />
          <ul className="divide-y divide-wine-900/10">
            {sacola.linhas.map((linha) => (
              <LinhaDaSacola key={linha.chave} linha={linha} />
            ))}
          </ul>
          <Sugestoes linhas={sacola.linhas} subtotal={subtotal} />
          <Presente />
          <DeliveryEstimator
            itens={itensPrazo}
            freteGratis={freteGratis}
            notaValor={
              modo === "shopify" ? "O valor do frete aparece no pagamento." : "O valor do frete a gente combina no WhatsApp."
            }
          />
          {local && (
            <p className="rounded-2xl bg-wine-700/5 px-4 py-3 text-sm leading-relaxed text-ink/80">
              Você é de <strong className="font-medium text-wine-800">{estimativa?.cidadeRegiao}</strong>! Suas peças
              estão aqui com a gente: finalize pelo WhatsApp e combine a entrega ou a retirada.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}

function atributosDoPedido(sacola: ReturnType<typeof useSacola>["sacola"], dataDesejada: string, cep: string) {
  const atributos: { chave: string; valor: string }[] = [];
  if (dataDesejada) {
    const [a, m, d] = dataDesejada.split("-");
    atributos.push({ chave: "Data desejada", valor: `${d}/${m}/${a}` });
  }
  if (cep) atributos.push({ chave: "CEP informado", valor: mascararCep(cep) });
  if (sacola.presente) {
    atributos.push({ chave: "Presente", valor: "Sim" });
    if (sacola.semPreco) atributos.push({ chave: "Sem preço na nota", valor: "Sim" });
    if (sacola.bilhete.trim()) atributos.push({ chave: "Bilhete", valor: sacola.bilhete.trim() });
  }
  const listas = [...new Set(sacola.linhas.map((l) => l.lista?.noiva).filter(Boolean))];
  if (listas.length) atributos.push({ chave: "Lista do chá", valor: listas.join(", ") });
  return atributos;
}

function BarraFreteGratis({ subtotal }: { subtotal: number }) {
  if (!loja.freteGratis.ativo) return null;
  const limite = loja.freteGratis.aPartirDe;
  const falta = Math.max(0, limite - subtotal);
  const progresso = Math.min(100, (subtotal / limite) * 100);
  return (
    <div className="rounded-2xl bg-cream/60 px-4 py-3">
      <p className="text-sm text-ink/80">
        {falta > 0 ? (
          <>
            Faltam <strong className="font-medium text-wine-800">{formatarPreco(falta)}</strong> para o frete grátis
          </>
        ) : (
          <span className="font-medium text-wine-800">Oba! Seu frete é grátis ✨</span>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-wine-900/10" aria-hidden>
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400 transition-[width] duration-500"
          style={{ width: `${progresso}%` }}
        />
      </div>
    </div>
  );
}

function LinhaDaSacola({ linha }: { linha: LinhaSacola }) {
  const { alterarQuantidade, remover } = useSacola();
  const detalhes = [linha.cor !== "Único" ? linha.cor : null, linha.tamanho !== "Único" ? `tam. ${linha.tamanho}` : null]
    .filter(Boolean)
    .join(" · ");
  const prazo = linha.prazoFornecedor ?? loja.prazoFornecedorPadrao;
  const importada = linha.origem === "internacional" ? prazoInternacional(linha.prazoFornecedor) : null;

  return (
    <li className="flex gap-3 py-4 first:pt-0">
      <Link
        href={`/produtos/${linha.handle}`}
        onClick={fecharSacola}
        className="relative h-24 w-[4.8rem] shrink-0 overflow-hidden rounded-lg bg-cream"
      >
        {linha.imagem ? (
          <Image src={linha.imagem.src} alt={linha.imagem.alt} fill sizes="80px" className="object-cover" />
        ) : (
          <span className="grid size-full place-items-center">
            <Emblem className="h-12 text-gold-600/70" />
          </span>
        )}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/produtos/${linha.handle}`}
            onClick={fecharSacola}
            className="font-serif text-lg leading-tight text-wine-800"
          >
            {linha.titulo}
          </Link>
          <button
            type="button"
            onClick={() => remover(linha.chave)}
            aria-label={`Tirar ${linha.titulo} da sacola`}
            className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-ink/50 hover:text-wine-700"
          >
            <TrashIcon className="size-4.5" />
          </button>
        </div>
        {detalhes && <p className="mt-0.5 text-xs text-ink/70">{detalhes}</p>}
        {linha.lista && (
          <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-wine-700/8 px-2 py-0.5 text-[0.65rem] text-wine-700">
            <HeartIcon className="size-2.5" /> presente para a lista de {linha.lista.noiva}
          </p>
        )}
        <p className={`mt-1 text-[0.6rem] uppercase tracking-[0.18em] ${linha.origem === "estoque" ? "text-wine-700" : "text-ink/55"}`}>
          {linha.origem === "estoque"
            ? "pronta entrega"
            : importada
              ? `envio internacional · chega em ${importada.min}–${importada.max} dias úteis`
              : `sob encomenda · sai em ${prazo.min}–${prazo.max} dias úteis`}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center rounded-full border border-wine-900/15">
            <button
              type="button"
              onClick={() => alterarQuantidade(linha.chave, linha.quantidade - 1)}
              aria-label="Diminuir quantidade"
              className="grid size-9 place-items-center text-wine-700"
            >
              <MinusIcon className="size-4" />
            </button>
            <span className="w-6 text-center text-sm" aria-live="polite">
              {linha.quantidade}
            </span>
            <button
              type="button"
              onClick={() => alterarQuantidade(linha.chave, linha.quantidade + 1)}
              disabled={linha.quantidade >= 10 || Boolean(linha.lista)}
              aria-label="Aumentar quantidade"
              className="grid size-9 place-items-center text-wine-700 disabled:opacity-30"
            >
              <PlusIcon className="size-4" />
            </button>
          </div>
          <span className="text-sm text-ink">{formatarPreco(linha.preco * linha.quantidade)}</span>
        </div>
      </div>
    </li>
  );
}

function Sugestoes({ linhas, subtotal }: { linhas: LinhaSacola[]; subtotal: number }) {
  const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
  const modelos = [...new Set(linhas.map((l) => l.modelo).filter(Boolean))].join(",");
  const excluir = [...new Set(linhas.map((l) => l.handle))].join(",");
  const falta = loja.freteGratis.ativo ? Math.max(0, loja.freteGratis.aPartirDe - subtotal) : 0;
  const faltaArredondada = Math.ceil(falta / 10) * 10;

  useEffect(() => {
    const controle = new AbortController();
    const params = new URLSearchParams({ modelos, excluir, falta: String(faltaArredondada) });
    fetch(`/api/sugestoes?${params}`, { signal: controle.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((dados: Sugestao[]) => setSugestoes(dados))
      .catch(() => undefined);
    return () => controle.abort();
  }, [modelos, excluir, faltaArredondada]);

  if (sugestoes.length === 0) return null;
  const temConjunto = sugestoes.some((s) => s.motivo === "conjunto");

  return (
    <section aria-label="Sugestões">
      <p className="text-[0.62rem] uppercase tracking-[0.3em] text-wine-700">
        {temConjunto ? "complete o conjunto" : "que tal levar junto?"}
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {sugestoes.slice(0, 2).map((s) => (
          <li key={s.handle}>
            <Link href={`/produtos/${s.handle}`} onClick={fecharSacola} className="group flex items-center gap-2.5">
              <span className="relative h-16 w-13 shrink-0 overflow-hidden rounded-md bg-cream">
                {s.imagem ? (
                  <Image src={s.imagem.src} alt="" fill sizes="56px" className="object-cover" />
                ) : (
                  <span className="grid size-full place-items-center">
                    <Emblem className="h-9 text-gold-600/70" />
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-serif text-base leading-tight text-wine-800 group-hover:underline">
                  {s.titulo}
                </span>
                <span className="block text-xs text-ink/70">{formatarPreco(s.preco)}</span>
                {s.motivo === "frete" && falta > 0 && (
                  <span className="block text-[0.62rem] text-wine-700">garante o frete grátis</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Presente() {
  const { sacola, definirPresente } = useSacola();
  const idBilhete = useId();
  return (
    <section className="rounded-2xl border border-wine-900/10 p-4">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span>
          <span className="block font-serif text-lg text-wine-800">É presente?</span>
          <span className="block text-xs text-ink/65">Embalagem caprichada e bilhete escrito por você.</span>
        </span>
        <input
          type="checkbox"
          checked={sacola.presente}
          onChange={(e) => definirPresente({ presente: e.target.checked })}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-7 w-12 shrink-0 rounded-full bg-wine-900/15 transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-ivory after:shadow after:transition-transform peer-checked:bg-wine-700 peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-wine-700"
        />
      </label>
      {sacola.presente && (
        <div className="mt-4 space-y-3">
          <label htmlFor={idBilhete} className="block">
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">bilhete</span>
            <textarea
              id={idBilhete}
              rows={3}
              maxLength={loja.presente.bilheteMax}
              value={sacola.bilhete}
              onChange={(e) => definirPresente({ bilhete: e.target.value })}
              placeholder="Escreva a sua mensagem…"
              className="w-full resize-none rounded-2xl border border-wine-900/20 bg-ivory px-4 py-3 text-base outline-none focus:border-wine-700"
            />
            <span className="block text-right text-[0.65rem] text-ink/50">
              {sacola.bilhete.length}/{loja.presente.bilheteMax}
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={sacola.semPreco}
              onChange={(e) => definirPresente({ semPreco: e.target.checked })}
              className="mt-0.5 size-4 accent-wine-700"
            />
            Não colocar o preço no pacote
          </label>
        </div>
      )}
    </section>
  );
}

function FinalizarWhatsapp({
  onVoltar,
  onEnviado,
  freteGratis,
}: {
  onVoltar: () => void;
  onEnviado: () => void;
  freteGratis: boolean;
}) {
  const { sacola } = useSacola();
  const [entrega] = useEntrega();
  const itensPrazo = sacola.linhas.map((l) => ({ origem: l.origem, prazoFornecedor: l.prazoFornecedor }));
  const estimativa = useEstimativa(itensPrazo, { freteGratis });
  const [nome, setNome] = useState("");
  const [pagamento, setPagamento] = useState("Pix");
  const [opcaoId, setOpcaoId] = useState<string>("");
  const [erro, setErro] = useState("");
  const idNome = useId();

  const opcoes = estimativa?.opcoes ?? [];
  const opcao = opcoes.find((o) => o.id === opcaoId) ?? opcoes[0] ?? null;

  async function enviar() {
    if (!nome.trim()) {
      setErro("Conte seu nome para a gente.");
      return;
    }
    const mensagem = mensagemDoPedido({
      sacola,
      entrega,
      nome,
      pagamento,
      opcao,
      cidadeRegiao: estimativa?.cidadeRegiao,
      freteGratis,
    });
    // Abre o WhatsApp primeiro (o navegador do celular bloqueia janelas abertas depois de esperar).
    window.open(whatsappLink(mensagem), "_blank", "noopener,noreferrer");
    rastrear("Contact", { content_category: "pedido-whatsapp" });
    const porLista = new Map<string, string[]>();
    for (const l of sacola.linhas) {
      if (l.lista) porLista.set(l.lista.id, [...(porLista.get(l.lista.id) ?? []), l.lista.itemId]);
    }
    await Promise.all([...porLista].map(([id, itens]) => reservarItensAction(id, itens, nome).catch(() => 0)));
    onEnviado();
  }

  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-ink/80">
        A gente monta a mensagem com as suas peças, você envia e combinamos o pagamento e a entrega por lá.
      </p>
      <label htmlFor={idNome} className="block">
        <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">seu nome</span>
        <input
          id={idNome}
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
            setErro("");
          }}
          autoComplete="given-name"
          className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory px-4 text-base outline-none focus:border-wine-700"
        />
      </label>
      <fieldset>
        <legend className="mb-2 text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">como prefere pagar</legend>
        <div className="flex flex-wrap gap-2">
          {["Pix", "Cartão de crédito", "Combinar"].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPagamento(p)}
              aria-pressed={pagamento === p}
              className={`h-10 rounded-full border px-4 text-sm ${pagamento === p ? "border-wine-700 bg-wine-700 text-ivory" : "border-wine-900/20"}`}
            >
              {p}
            </button>
          ))}
        </div>
      </fieldset>
      {opcoes.length > 0 ? (
        <fieldset>
          <legend className="mb-2 text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">entrega</legend>
          <div className="space-y-2">
            {opcoes.map((o) => (
              <label
                key={o.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 ${opcao?.id === o.id ? "border-wine-700 bg-wine-700/5" : "border-wine-900/15"}`}
              >
                <input
                  type="radio"
                  name="entrega"
                  checked={opcao?.id === o.id}
                  onChange={() => setOpcaoId(o.id)}
                  className="mt-1 accent-wine-700"
                />
                <span>
                  <span className="block text-sm font-medium">
                    {o.nome}
                    {o.preco !== undefined && (
                      <span className="ml-2 font-normal text-wine-700">
                        {o.preco === 0 ? "grátis" : formatarPreco(o.preco)}
                      </span>
                    )}
                  </span>
                  <span className="block text-xs text-ink/65">{o.detalhe}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p className="rounded-2xl bg-cream/60 px-4 py-3 text-xs text-ink/70">
          Dica: informe seu CEP na sacola para a gente já mandar o prazo certinho.
        </p>
      )}
      {entrega.dataDesejada && (
        <p className="text-xs text-ink/70">Vamos avisar que você precisa receber até {dataLonga(entrega.dataDesejada)}.</p>
      )}
      {erro && (
        <p role="alert" className="text-sm text-wine-700">
          {erro}
        </p>
      )}
      <button type="button" onClick={enviar} className={buttonClasses("wine", "h-12 w-full py-0")}>
        <WhatsAppIcon className="size-4" />
        abrir o WhatsApp com meu pedido
      </button>
      <button
        type="button"
        onClick={onVoltar}
        className="w-full text-center text-[0.66rem] uppercase tracking-[0.22em] text-wine-700 underline underline-offset-4"
      >
        voltar para a sacola
      </button>
      <p className="text-center text-xs text-ink/55">Atendimento: {contact.whatsappDisplay}</p>
    </div>
  );
}

function PedidoEnviado({ onEsvaziar, onVoltar }: { onEsvaziar: () => void; onVoltar: () => void }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-wine-700 text-ivory">
        <CheckIcon className="size-7" />
      </span>
      <p className="mt-5 font-serif text-3xl text-wine-800">pedido montado!</p>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/75">
        Seu pedido abriu no WhatsApp. É só enviar a mensagem que a gente responde rapidinho para confirmar.
      </p>
      <div className="mt-6 flex w-full flex-col gap-2">
        <button type="button" onClick={onEsvaziar} className={buttonClasses("wine", "w-full")}>
          enviei, pode esvaziar a sacola
        </button>
        <button type="button" onClick={onVoltar} className={buttonClasses("outline-wine", "w-full")}>
          ainda não enviei
        </button>
      </div>
    </div>
  );
}

function SacolaVazia({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <Emblem draw className="h-28 text-gold-600" />
      <p className="mt-6 font-serif text-3xl text-wine-800">sua sacola está vazia</p>
      <p className="mt-2 text-sm text-ink/70">Que tal começar pelas peças mais amadas?</p>
      <div className="mt-6 flex w-full flex-col gap-2">
        <Link href="/colecoes/lingerie" onClick={onClose} className={buttonClasses("wine", "w-full")}>
          ver lingerie
        </Link>
        <a href={whatsappLink()} {...external} className={buttonClasses("outline-wine", "w-full")}>
          <WhatsAppIcon className="size-4" />
          pedir ajuda no WhatsApp
        </a>
      </div>
    </div>
  );
}
