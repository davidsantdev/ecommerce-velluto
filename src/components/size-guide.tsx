"use client";

import { useId, useState } from "react";

import { useMeusTamanhos } from "@/lib/favoritos";
import {
  comoMedir,
  guias,
  nomesMedida,
  sugerirTamanho,
  type GuiaId,
  type Medida,
  type MedidasCliente,
} from "@/lib/medidas";
import { external, whatsappLink } from "@/lib/site";
import { buttonClasses } from "./button-link";
import { CheckIcon, WhatsAppIcon } from "./icons";

type Aba = "tabela" | "medir" | "calcular";

type Props = {
  /** Tabela aberta primeiro (a da peça). */
  guiaInicial?: GuiaId | null;
  /** Tamanhos que a peça tem, para oferecer "usar este tamanho". */
  tamanhosDaPeca?: string[];
  onEscolher?: (tamanho: string) => void;
};

/** Guia de medidas: tabela, como medir (com desenho) e calculadora de tamanho. */
export function SizeGuide({ guiaInicial, tamanhosDaPeca, onEscolher }: Props) {
  const [aba, setAba] = useState<Aba>("calcular");
  const [guiaId, setGuiaId] = useState<GuiaId>(guiaInicial ?? "roupa");

  return (
    <div>
      <div role="tablist" aria-label="Guia de medidas" className="flex rounded-full bg-cream p-1">
        {(
          [
            ["calcular", "meu tamanho"],
            ["tabela", "tabela"],
            ["medir", "como medir"],
          ] as [Aba, string][]
        ).map(([id, rotulo]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={aba === id}
            onClick={() => setAba(id)}
            className={`h-10 flex-1 rounded-full text-[0.66rem] font-medium uppercase tracking-[0.18em] transition-colors ${
              aba === id ? "bg-wine-700 text-ivory shadow-sm" : "text-wine-700"
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {aba === "calcular" && (
          <Calculadora guiaInicial={guiaInicial} tamanhosDaPeca={tamanhosDaPeca} onEscolher={onEscolher} />
        )}
        {aba === "tabela" && <Tabela guiaId={guiaId} onTrocar={setGuiaId} />}
        {aba === "medir" && <ComoMedir />}
      </div>
    </div>
  );
}

function Tabela({ guiaId, onTrocar }: { guiaId: GuiaId; onTrocar: (id: GuiaId) => void }) {
  const guia = guias[guiaId];
  return (
    <div>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {(Object.keys(guias) as GuiaId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onTrocar(id)}
            aria-pressed={id === guiaId}
            className={`h-9 shrink-0 rounded-full border px-4 text-sm ${
              id === guiaId ? "border-wine-700 bg-wine-700 text-ivory" : "border-wine-900/15 text-ink"
            }`}
          >
            {guias[id].titulo.split(",")[0]}
          </button>
        ))}
      </div>
      <p className="mt-4 text-xs text-ink/65">Medidas do corpo, em centímetros. Vale para {guia.usaEm}.</p>
      <div className="mt-3 overflow-x-auto rounded-2xl ring-1 ring-wine-900/10">
        <table className="w-full min-w-[20rem] text-sm">
          <thead className="bg-cream text-left text-[0.62rem] uppercase tracking-[0.2em] text-wine-700">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-medium">
                tamanho
              </th>
              {guia.medidas.map((m) => (
                <th key={m} scope="col" className="px-3 py-2.5 font-medium">
                  {nomesMedida[m]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-wine-900/10">
            {guia.linhas.map((linha) => (
              <tr key={linha.tamanho}>
                <th scope="row" className="px-3 py-2.5 text-left font-serif text-lg text-wine-800">
                  {linha.tamanho}
                </th>
                {guia.medidas.map((m) => (
                  <td key={m} className="px-3 py-2.5 text-ink/80">
                    {linha.faixas[m] ? `${linha.faixas[m]![0]}–${linha.faixas[m]![1]}` : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink/75">{guia.dica}</p>
    </div>
  );
}

function ComoMedir() {
  const ordem: Medida[] = ["busto", "sobBusto", "cintura", "quadril"];
  return (
    <div className="grid gap-6 sm:grid-cols-[10rem_1fr] sm:items-center">
      <MeasureFigure />
      <ol className="space-y-4">
        {ordem.map((m, i) => (
          <li key={m} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-wine-700 font-serif text-sm text-ivory">
              {i + 1}
            </span>
            <span>
              <span className="block font-serif text-lg leading-tight text-wine-800">{nomesMedida[m]}</span>
              <span className="block text-sm leading-relaxed text-ink/75">{comoMedir[m]}</span>
            </span>
          </li>
        ))}
        <li className="rounded-2xl bg-cream/70 px-4 py-3 text-sm leading-relaxed text-ink/75">
          Use uma fita métrica de costura, de preferência sem roupa ou só com a roupa íntima. A fita fica reta e
          encostada no corpo, sem apertar.
        </li>
      </ol>
    </div>
  );
}

/** Manequim em traço fino (como nas fotos da VELLUTO), com as quatro medidas. */
export function MeasureFigure({ className = "" }: { className?: string }) {
  const linhas: [string, number, number][] = [
    ["M31 80 Q80 95 129 80", 1, 80],
    ["M40 103 Q80 115 120 103", 2, 103],
    ["M53 133 Q80 142 107 133", 3, 133],
    ["M40 173 Q80 186 120 173", 4, 173],
  ];
  return (
    <svg
      viewBox="0 0 170 260"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Manequim com as quatro medidas: busto, sob o busto, cintura e quadril"
      className={`draw mx-auto h-64 text-wine-700 ${className}`}
    >
      <path
        pathLength={1}
        strokeWidth="1.2"
        d="M70 14C70 24 66 30 56 34C45 38 37 45 35 59C33 72 35 84 39 97C43 110 51 120 53 133C55 145 45 157 41 171C39 181 43 193 51 202H109C117 193 121 181 119 171C115 157 105 145 107 133C109 120 117 110 121 97C125 84 127 72 125 59C123 45 115 38 104 34C94 30 90 24 90 14Z"
      />
      <path pathLength={1} strokeWidth="1.2" d="M70 14C74 11 86 11 90 14" />
      <path pathLength={1} strokeWidth="1.2" d="M80 202V246M58 252C64 247 96 247 102 252" />
      {linhas.map(([d, numero, y]) => (
        <g key={numero} className="text-gold-600" stroke="currentColor">
          <path d={d} pathLength={1} strokeWidth="1.4" />
          <path d={`M${numero === 3 ? 109 : 129} ${y}H146`} pathLength={1} strokeWidth="0.8" />
          <circle cx="154" cy={y} r="8" fill="var(--color-wine-700)" stroke="none" className="draw-fill" />
          <text
            x="154"
            y={y + 4}
            textAnchor="middle"
            fill="var(--color-ivory)"
            stroke="none"
            className="font-serif"
            fontSize="11"
          >
            {numero}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Calculadora({ guiaInicial, tamanhosDaPeca, onEscolher }: Props) {
  const [meus, definirMeus] = useMeusTamanhos();
  const [medidas, setMedidas] = useState<MedidasCliente>(meus.medidas ?? {});
  const [salvo, setSalvo] = useState(false);
  const id = useId();

  const campos: Medida[] = ["busto", "sobBusto", "cintura", "quadril"];
  const resultados = (Object.keys(guias) as GuiaId[]).map((gid) => ({ gid, ...sugerirTamanho(gid, medidas) }));
  const algum = resultados.some((r) => r.tamanho);
  const daPeca = guiaInicial ? resultados.find((r) => r.gid === guiaInicial) : null;
  const tamanhoDaPeca =
    daPeca?.tamanho && tamanhosDaPeca?.includes(daPeca.tamanho) ? daPeca.tamanho : null;

  function salvar() {
    const novos = { ...meus, medidas };
    for (const r of resultados) if (r.tamanho) novos[r.gid] = r.tamanho;
    definirMeus(novos);
    setSalvo(true);
  }

  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-ink/75">
        Coloque suas medidas em centímetros (pode deixar alguma em branco). A gente sugere o tamanho de cada tipo de
        peça.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {campos.map((campo) => (
          <label key={campo} htmlFor={`${id}-${campo}`} className="block">
            <span className="mb-1 block text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">
              {nomesMedida[campo]}
            </span>
            <span className="relative block">
              <input
                id={`${id}-${campo}`}
                inputMode="decimal"
                placeholder="—"
                value={medidas[campo] ?? ""}
                onChange={(e) => {
                  const valor = Number(e.target.value.replace(",", ".").replace(/[^\d.]/g, ""));
                  setMedidas((m) => ({ ...m, [campo]: valor > 0 && valor < 250 ? valor : undefined }));
                  setSalvo(false);
                }}
                className="h-12 w-full rounded-full border border-wine-900/20 bg-ivory pr-10 pl-4 text-base outline-none focus:border-wine-700"
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-ink/50">cm</span>
            </span>
          </label>
        ))}
      </div>

      {algum && (
        <div className="rounded-2xl bg-cream/70 p-4" aria-live="polite">
          <p className="text-[0.6rem] uppercase tracking-[0.25em] text-wine-700">sugestão</p>
          <ul className="mt-2 space-y-1.5">
            {resultados
              .filter((r) => r.tamanho)
              .map((r) => (
                <li key={r.gid} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink/75">{guias[r.gid].titulo.split(",")[0]}</span>
                  <span className="font-serif text-2xl leading-none text-wine-800">{r.tamanho}</span>
                </li>
              ))}
          </ul>
          {resultados.some((r) => r.dividida) && (
            <p className="mt-3 text-xs leading-relaxed text-ink/65">
              Suas medidas ficaram entre dois tamanhos em algum tipo de peça: sugerimos o maior, que veste melhor.
            </p>
          )}
          {resultados.some((r) => r.acimaDaTabela || r.abaixoDaTabela) && (
            <p className="mt-3 text-xs leading-relaxed text-wine-700">
              Alguma medida ficou fora da nossa tabela. Chame a gente no WhatsApp que ajudamos a escolher.
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2">
            {tamanhoDaPeca && onEscolher && (
              <button type="button" onClick={() => onEscolher(tamanhoDaPeca)} className={buttonClasses("wine", "w-full")}>
                usar o tamanho {tamanhoDaPeca} nesta peça
              </button>
            )}
            <button type="button" onClick={salvar} className={buttonClasses("outline-wine", "w-full")}>
              {salvo ? (
                <>
                  <CheckIcon className="size-4" /> salvo em meus tamanhos
                </>
              ) : (
                "salvar em meus tamanhos"
              )}
            </button>
          </div>
        </div>
      )}

      <a
        href={whatsappLink("Oi! Queria ajuda para escolher meu tamanho 💗")}
        {...external}
        className="flex items-center justify-center gap-2 text-[0.66rem] uppercase tracking-[0.22em] text-wine-700"
      >
        <WhatsAppIcon className="size-4" /> ainda na dúvida? a gente te ajuda
      </a>
    </div>
  );
}
