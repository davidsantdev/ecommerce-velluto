"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import {
  adicionarItemAction,
  atualizarListaAction,
  lerListaParaEditar,
  liberarItemAction,
  removerItemAction,
} from "@/app/actions/listas";
import { buttonClasses } from "@/components/button-link";
import { Emblem } from "@/components/emblem";
import { CheckIcon, PlusIcon, SearchIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";
import { imagemDoProduto } from "@/lib/catalogo/imagem";
import type { Produto } from "@/lib/catalogo/tipos";
import { useMinhasListas } from "@/lib/favoritos";
import { formatarPreco } from "@/lib/format";
import { dataLonga } from "@/lib/frete/datas";
import { useHidratado } from "@/lib/local";
import { guiaDoTipo, guias, type GuiaId } from "@/lib/medidas";
import type { Lista } from "@/lib/servidor/listas";

type ListaEdicao = Omit<Lista, "segredo">;

/** O segredo de edição vem depois do # no link (não vai para o servidor nem para outros sites). */
function assinarHash(aviso: () => void) {
  window.addEventListener("hashchange", aviso);
  return () => window.removeEventListener("hashchange", aviso);
}

function useSegredoDoLink() {
  return useSyncExternalStore(
    assinarHash,
    () => window.location.hash.slice(1),
    () => "",
  );
}

export function EditarLista({ id, produtos }: { id: string; produtos: Produto[] }) {
  const hidratado = useHidratado();
  const segredo = useSegredoDoLink();
  const [lista, setLista] = useState<ListaEdicao | null | undefined>(undefined);
  const [, definirListas] = useMinhasListas();
  const [versao, setVersao] = useState(0);
  const recarregar = () => setVersao((v) => v + 1);

  useEffect(() => {
    if (!segredo) return;
    let ativo = true;
    lerListaParaEditar(id, segredo).then((dados) => {
      if (!ativo) return;
      setLista(dados);
      if (dados) {
        definirListas((atuais) => [
          { id, segredo, noiva: dados.noiva, dataCha: dados.dataCha },
          ...atuais.filter((l) => l.id !== id),
        ]);
      }
    });
    return () => {
      ativo = false;
    };
  }, [id, segredo, versao, definirListas]);

  if (!hidratado || (segredo && lista === undefined)) {
    return <div className="h-40 animate-pulse rounded-3xl bg-cream/60" />;
  }
  if (!segredo || !lista) {
    return (
      <div className="py-12 text-center">
        <p className="font-serif text-2xl text-wine-800">link de edição inválido</p>
        <p className="mt-2 text-sm text-ink/70">Abra a lista pelo link que você recebeu ao criar, ou pela Minha conta.</p>
        <Link href="/cha-de-lingerie/criar" className={buttonClasses("wine", "mt-6")}>
          criar uma lista
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <Resumo lista={lista} />
      <Itens lista={lista} segredo={segredo} onMudou={recarregar} />
      <Escolher lista={lista} segredo={segredo} produtos={produtos} onMudou={recarregar} />
      <Detalhes lista={lista} segredo={segredo} onMudou={recarregar} />
    </div>
  );
}

function Resumo({ lista }: { lista: ListaEdicao }) {
  const [copiado, setCopiado] = useState(false);
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/cha-de-lingerie/lista/${lista.id}`;
  const texto = `Oi! Essa é a lista do meu chá de lingerie 💗 ${url}`;
  return (
    <section className="rounded-3xl bg-cream/60 p-5 text-center md:p-8">
      <p className="font-serif text-3xl text-wine-800">lista de {lista.noiva}</p>
      <p className="mt-1 text-sm text-ink/70">chá em {dataLonga(lista.dataCha)}</p>
      <p className="mt-4 text-sm text-ink/80">Mande este link para as convidadas (ele não deixa editar):</p>
      <p className="mt-2 break-all rounded-full bg-ivory px-4 py-2 text-xs text-wine-700">{url}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(texto)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("wine")}
        >
          <WhatsAppIcon className="size-4" /> mandar no WhatsApp
        </a>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(url).catch(() => undefined);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 2000);
          }}
          className={buttonClasses("outline-wine")}
        >
          {copiado ? <CheckIcon className="size-4" /> : null}
          {copiado ? "copiado" : "copiar link"}
        </button>
        <Link href={`/cha-de-lingerie/lista/${lista.id}`} className={buttonClasses("outline-wine")}>
          ver como convidada
        </Link>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-ink/55">
        O link de edição fica salvo neste aparelho, em Minha conta. Não compartilhe a página que você está vendo agora.
      </p>
    </section>
  );
}

function Itens({ lista, segredo, onMudou }: { lista: ListaEdicao; segredo: string; onMudou: () => void }) {
  if (lista.itens.length === 0) {
    return (
      <section className="text-center">
        <p className="font-serif text-2xl text-wine-800 italic">sua lista ainda está vazia</p>
        <p className="mt-1 text-sm text-ink/70">Escolha as peças logo abaixo.</p>
      </section>
    );
  }
  return (
    <section>
      <h2 className="font-serif text-3xl text-wine-800">peças da lista ({lista.itens.length})</h2>
      <ul className="mt-4 divide-y divide-wine-900/10">
        {lista.itens.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-cream">
              {item.imagem ? (
                <Image src={item.imagem.src} alt="" fill sizes="64px" className="object-cover" />
              ) : (
                <span className="grid size-full place-items-center">
                  <Emblem className="h-10 text-gold-600/70" />
                </span>
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg leading-tight text-wine-800">{item.titulo}</span>
              <span className="block text-xs text-ink/65">
                {[item.cor !== "Único" ? item.cor : null, item.tamanho !== "Único" ? `tam. ${item.tamanho}` : null]
                  .filter(Boolean)
                  .join(" · ")}{" "}
                · {formatarPreco(item.preco)}
              </span>
              <span className={`mt-1 block text-[0.62rem] uppercase tracking-[0.18em] ${item.status === "disponivel" ? "text-ink/55" : "text-wine-700"}`}>
                {item.status === "disponivel"
                  ? "disponível"
                  : `${item.status === "comprado" ? "comprado" : "reservado"} por ${item.presenteadoPor ?? "uma convidada"}`}
              </span>
            </span>
            {item.status === "reservado" ? (
              <button
                type="button"
                onClick={async () => {
                  await liberarItemAction(lista.id, segredo, item.id);
                  onMudou();
                }}
                className="text-[0.62rem] uppercase tracking-[0.18em] text-wine-700 underline underline-offset-4"
              >
                liberar
              </button>
            ) : item.status === "disponivel" ? (
              <button
                type="button"
                aria-label={`Tirar ${item.titulo} da lista`}
                onClick={async () => {
                  await removerItemAction(lista.id, segredo, item.id);
                  onMudou();
                }}
                className="grid size-10 place-items-center rounded-full text-ink/50 hover:text-wine-700"
              >
                <TrashIcon className="size-5" />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Escolher({
  lista,
  segredo,
  produtos,
  onMudou,
}: {
  lista: ListaEdicao;
  segredo: string;
  produtos: Produto[];
  onMudou: () => void;
}) {
  const [busca, setBusca] = useState("");
  const filtrados = useMemo(() => {
    const t = busca
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim();
    if (!t) return produtos;
    return produtos.filter((p) =>
      `${p.titulo} ${p.tipo} ${p.colecoes.join(" ")}`
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .includes(t),
    );
  }, [busca, produtos]);

  return (
    <section>
      <h2 className="font-serif text-3xl text-wine-800">escolher peças</h2>
      <p className="mt-1 text-sm text-ink/70">O tamanho já vem com o seu. Você também pode adicionar pela página de cada peça.</p>
      <label className="relative mt-4 block">
        <span className="sr-only">Buscar peças</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-wine-700" />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="buscar: camisola, renda, robe…"
          className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory pr-4 pl-12 text-base outline-none focus:border-wine-700"
        />
      </label>
      <ul className="mt-4 divide-y divide-wine-900/10">
        {filtrados.map((p) => (
          <LinhaProduto key={p.handle} produto={p} lista={lista} segredo={segredo} onMudou={onMudou} />
        ))}
      </ul>
    </section>
  );
}

function LinhaProduto({
  produto,
  lista,
  segredo,
  onMudou,
}: {
  produto: Produto;
  lista: ListaEdicao;
  segredo: string;
  onMudou: () => void;
}) {
  const guia = guiaDoTipo(produto.tipo);
  const tamanhoDela = guia ? lista.tamanhos[guia] : undefined;
  const [cor, setCor] = useState(produto.cores[0].nome);
  const [tamanho, setTamanho] = useState(
    produto.tamanhos.length === 1
      ? produto.tamanhos[0]
      : tamanhoDela && produto.tamanhos.includes(tamanhoDela)
        ? tamanhoDela
        : "",
  );
  const [estado, setEstado] = useState<"" | "salvando" | "ok" | string>("");
  const img = imagemDoProduto(produto);
  const jaTem = lista.itens.some((i) => i.handle === produto.handle && i.cor === cor && i.tamanho === tamanho);

  async function adicionar() {
    if (!tamanho) {
      setEstado("escolha o tamanho");
      return;
    }
    setEstado("salvando");
    const r = await adicionarItemAction(lista.id, segredo, produto.handle, cor, tamanho);
    setEstado("ok" in r ? "ok" : r.erro);
    onMudou();
  }

  const select = "h-10 rounded-full border border-wine-900/20 bg-ivory px-3 text-sm";

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-cream">
        {img ? (
          <Image src={img.src} alt="" fill sizes="64px" className="object-cover" />
        ) : (
          <span className="grid size-full place-items-center">
            <Emblem className="h-10 text-gold-600/70" />
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-lg leading-tight text-wine-800">{produto.titulo}</span>
        <span className="block text-xs text-ink/65">{formatarPreco(produto.preco)}</span>
        {estado && estado !== "salvando" && estado !== "ok" && <span className="block text-xs text-wine-700">{estado}</span>}
      </span>
      <span className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        {produto.cores.length > 1 && (
          <select aria-label="Cor" value={cor} onChange={(e) => setCor(e.target.value)} className={select}>
            {produto.cores.map((c) => (
              <option key={c.nome}>{c.nome}</option>
            ))}
          </select>
        )}
        {produto.tamanhos.length > 1 && (
          <select aria-label="Tamanho" value={tamanho} onChange={(e) => setTamanho(e.target.value)} className={select}>
            <option value="">tamanho</option>
            {produto.tamanhos.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
        <button
          type="button"
          onClick={adicionar}
          disabled={jaTem || estado === "salvando"}
          className={buttonClasses(jaTem ? "outline-wine" : "wine", "py-2.5 disabled:opacity-60")}
        >
          {jaTem ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}
          {jaTem ? "na lista" : "adicionar"}
        </button>
      </span>
    </li>
  );
}

function Detalhes({ lista, segredo, onMudou }: { lista: ListaEdicao; segredo: string; onMudou: () => void }) {
  const [mensagem, setMensagem] = useState(lista.mensagem);
  const [dataCha, setDataCha] = useState(lista.dataCha);
  const [tamanhos, setTamanhos] = useState(lista.tamanhos);
  const [salvo, setSalvo] = useState(false);

  return (
    <section className="rounded-3xl border border-wine-900/10 p-5 md:p-7">
      <h2 className="font-serif text-2xl text-wine-800">detalhes da lista</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">data do chá</span>
          <input
            type="date"
            value={dataCha}
            onChange={(e) => setDataCha(e.target.value)}
            className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory px-4 text-base"
          />
        </label>
        {(Object.keys(guias) as GuiaId[]).map((g) => (
          <label key={g} className="block">
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">
              {guias[g].titulo.split(",")[0]}
            </span>
            <select
              value={tamanhos[g] ?? ""}
              onChange={(e) => setTamanhos({ ...tamanhos, [g]: e.target.value || undefined })}
              className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory px-4 text-base"
            >
              <option value="">—</option>
              {guias[g].linhas.map((l) => (
                <option key={l.tamanho}>{l.tamanho}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <label className="mt-3 block">
        <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">recado</span>
        <textarea
          rows={3}
          maxLength={400}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          className="w-full resize-none rounded-2xl border border-wine-900/20 bg-ivory px-4 py-3 text-base"
        />
      </label>
      <button
        type="button"
        onClick={async () => {
          await atualizarListaAction(lista.id, segredo, { mensagem, dataCha, tamanhos });
          setSalvo(true);
          onMudou();
        }}
        className={buttonClasses("outline-wine", "mt-4")}
      >
        {salvo ? <CheckIcon className="size-4" /> : null}
        {salvo ? "salvo" : "salvar detalhes"}
      </button>
    </section>
  );
}
