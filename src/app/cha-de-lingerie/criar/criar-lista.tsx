"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { criarListaAction } from "@/app/actions/listas";
import { buttonClasses } from "@/components/button-link";
import { mascararCep, ufDoCep } from "@/lib/frete/cep";
import { hojeEmBelem, somarDias } from "@/lib/frete/datas";
import { useMeusTamanhos, useMinhasListas } from "@/lib/favoritos";
import { useHidratado } from "@/lib/local";
import { guias, type GuiaId } from "@/lib/medidas";

const campo = "h-12 w-full rounded-full border border-wine-900/20 bg-ivory px-4 text-base outline-none focus:border-wine-700";
const rotulo = "mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700";

export function CriarLista() {
  const router = useRouter();
  const hidratado = useHidratado();
  const [meus] = useMeusTamanhos();
  const [, definirListas] = useMinhasListas();
  const id = useId();

  const [noiva, setNoiva] = useState("");
  const [dataCha, setDataCha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [contato, setContato] = useState("");
  const [tamanhos, setTamanhos] = useState<Partial<Record<GuiaId, string>>>({});
  const [entregaTipo, setEntregaTipo] = useState<"noiva" | "convidada">("convidada");
  const [endereco, setEndereco] = useState({ nome: "", cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "" });
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const tamanhosEfetivos = { ...meus, ...tamanhos };
  const hoje = hidratado ? hojeEmBelem() : undefined;

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const resposta = await criarListaAction({
      noiva,
      dataCha,
      mensagem,
      contato,
      tamanhos: { sutia: tamanhosEfetivos.sutia, calcinha: tamanhosEfetivos.calcinha, roupa: tamanhosEfetivos.roupa },
      entregaTipo,
      endereco: entregaTipo === "noiva" ? { ...endereco, uf: ufDoCep(endereco.cep) ?? "" } : undefined,
    });
    if ("erro" in resposta) {
      setErro(resposta.erro ?? "Não deu certo. Tente de novo.");
      setEnviando(false);
      return;
    }
    definirListas((atuais) => [
      { id: resposta.id, segredo: resposta.segredo, noiva: noiva.trim(), dataCha },
      ...atuais.filter((l) => l.id !== resposta.id),
    ]);
    router.push(`/cha-de-lingerie/lista/${resposta.id}/editar#${resposta.segredo}`);
  }

  return (
    <form onSubmit={criar} className="space-y-8">
      <fieldset className="space-y-4">
        <legend className="font-serif text-2xl text-wine-800">1. o chá</legend>
        <label htmlFor={`${id}-noiva`} className="block">
          <span className={rotulo}>nome da noiva</span>
          <input id={`${id}-noiva`} required value={noiva} onChange={(e) => setNoiva(e.target.value)} className={campo} />
        </label>
        <label htmlFor={`${id}-data`} className="block">
          <span className={rotulo}>data do chá</span>
          <input
            id={`${id}-data`}
            type="date"
            required
            min={hoje ? somarDias(hoje, 1) : undefined}
            value={dataCha}
            onChange={(e) => setDataCha(e.target.value)}
            className={campo}
          />
        </label>
        <label htmlFor={`${id}-mensagem`} className="block">
          <span className={rotulo}>recado para as convidadas (opcional)</span>
          <textarea
            id={`${id}-mensagem`}
            rows={3}
            maxLength={400}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="ex.: Amigas, preparei essa listinha com muito carinho!"
            className="w-full resize-none rounded-2xl border border-wine-900/20 bg-ivory px-4 py-3 text-base outline-none focus:border-wine-700"
          />
        </label>
        <label htmlFor={`${id}-contato`} className="block">
          <span className={rotulo}>seu WhatsApp ou e-mail</span>
          <input
            id={`${id}-contato`}
            required
            value={contato}
            onChange={(e) => setContato(e.target.value)}
            placeholder="só a VELLUTO vê"
            className={campo}
          />
        </label>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl text-wine-800">2. seus tamanhos</legend>
        <p className="text-sm text-ink/70">
          As convidadas vão comprar nesses tamanhos. Não sabe?{" "}
          <Link href="/guia-de-medidas" target="_blank" className="text-wine-700 underline underline-offset-2">
            Descubra no guia de medidas
          </Link>
          .
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(guias) as GuiaId[]).map((g) => (
            <label key={g} className="block rounded-2xl bg-cream/60 px-4 py-3">
              <span className="block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">
                {guias[g].titulo.split(",")[0]}
              </span>
              <select
                value={tamanhosEfetivos[g] ?? ""}
                onChange={(e) => setTamanhos((t) => ({ ...t, [g]: e.target.value || undefined }))}
                className="mt-1 w-full bg-transparent font-serif text-2xl text-wine-800 outline-none"
              >
                <option value="">—</option>
                {guias[g].linhas.map((l) => (
                  <option key={l.tamanho} value={l.tamanho}>
                    {l.tamanho}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl text-wine-800">3. entrega dos presentes</legend>
        {(
          [
            ["convidada", "Cada convidada recebe em casa", "e leva o presente no dia do chá"],
            ["noiva", "Direto na minha casa", "as convidadas pagam e o pacote vai para o seu endereço"],
          ] as const
        ).map(([valor, titulo, texto]) => (
          <label
            key={valor}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 ${entregaTipo === valor ? "border-wine-700 bg-wine-700/5" : "border-wine-900/15"}`}
          >
            <input
              type="radio"
              name="entrega"
              checked={entregaTipo === valor}
              onChange={() => setEntregaTipo(valor)}
              className="mt-1 accent-wine-700"
            />
            <span>
              <span className="block text-sm font-medium">{titulo}</span>
              <span className="block text-xs text-ink/65">{texto}</span>
            </span>
          </label>
        ))}
        {entregaTipo === "noiva" && (
          <div className="grid gap-3 rounded-2xl bg-cream/50 p-4 sm:grid-cols-2">
            <p className="text-xs leading-relaxed text-ink/70 sm:col-span-2">
              Esse endereço aparece preenchido para quem for pagar o presente pelo site. Na lista pública, só a cidade
              aparece.
            </p>
            <Campo label="nome de quem recebe" valor={endereco.nome} onChange={(v) => setEndereco({ ...endereco, nome: v })} span />
            <Campo
              label="CEP"
              valor={mascararCep(endereco.cep)}
              onChange={(v) => setEndereco({ ...endereco, cep: v.replace(/\D/g, "").slice(0, 8) })}
              inputMode="numeric"
            />
            <Campo label="cidade" valor={endereco.cidade} onChange={(v) => setEndereco({ ...endereco, cidade: v })} />
            <Campo label="rua" valor={endereco.rua} onChange={(v) => setEndereco({ ...endereco, rua: v })} span />
            <Campo label="número" valor={endereco.numero} onChange={(v) => setEndereco({ ...endereco, numero: v })} />
            <Campo
              label="complemento"
              valor={endereco.complemento}
              onChange={(v) => setEndereco({ ...endereco, complemento: v })}
              opcional
            />
            <Campo label="bairro" valor={endereco.bairro} onChange={(v) => setEndereco({ ...endereco, bairro: v })} span />
          </div>
        )}
      </fieldset>

      {erro && (
        <p role="alert" className="text-sm text-wine-700">
          {erro}
        </p>
      )}
      <button type="submit" disabled={enviando} className={buttonClasses("wine", "w-full disabled:opacity-60")}>
        {enviando ? "criando…" : "criar e escolher as peças"}
      </button>
      <p className="text-center text-xs leading-relaxed text-ink/55">
        Você vai receber um link secreto para editar a lista. Ele fica salvo neste aparelho, em Minha conta.
      </p>
    </form>
  );
}

function Campo({
  label,
  valor,
  onChange,
  span,
  opcional,
  inputMode,
}: {
  label: string;
  valor: string;
  onChange: (v: string) => void;
  span?: boolean;
  opcional?: boolean;
  inputMode?: "numeric";
}) {
  const id = useId();
  return (
    <label htmlFor={id} className={`block ${span ? "sm:col-span-2" : ""}`}>
      <span className={rotulo}>{label}</span>
      <input
        id={id}
        required={!opcional}
        inputMode={inputMode}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className={campo}
      />
    </label>
  );
}
