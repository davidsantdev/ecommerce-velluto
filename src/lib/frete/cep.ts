// CEP: formato, estado pelo número e cidades da região atendida pelo WhatsApp.
// Não consulta nenhum serviço de fora: as faixas por estado são as dos Correios.
import { loja } from "@/lib/loja";

export type UF =
  | "AC" | "AL" | "AM" | "AP" | "BA" | "CE" | "DF" | "ES" | "GO" | "MA" | "MG" | "MS" | "MT" | "PA"
  | "PB" | "PE" | "PI" | "PR" | "RJ" | "RN" | "RO" | "RR" | "RS" | "SC" | "SE" | "SP" | "TO";

/** Faixas de CEP (5 primeiros dígitos) de cada estado. */
const FAIXAS: [number, number, UF][] = [
  [1000, 19999, "SP"],
  [20000, 28999, "RJ"],
  [29000, 29999, "ES"],
  [30000, 39999, "MG"],
  [40000, 48999, "BA"],
  [49000, 49999, "SE"],
  [50000, 56999, "PE"],
  [57000, 57999, "AL"],
  [58000, 58999, "PB"],
  [59000, 59999, "RN"],
  [60000, 63999, "CE"],
  [64000, 64999, "PI"],
  [65000, 65999, "MA"],
  [66000, 68899, "PA"],
  [68900, 68999, "AP"],
  [69000, 69299, "AM"],
  [69300, 69399, "RR"],
  [69400, 69899, "AM"],
  [69900, 69999, "AC"],
  [70000, 72799, "DF"],
  [72800, 72999, "GO"],
  [73000, 73699, "DF"],
  [73700, 76799, "GO"],
  [76800, 76999, "RO"],
  [77000, 77999, "TO"],
  [78000, 78899, "MT"],
  [79000, 79999, "MS"],
  [80000, 87999, "PR"],
  [88000, 89999, "SC"],
  [90000, 99999, "RS"],
];

export const nomesUF: Record<UF, string> = {
  AC: "Acre", AL: "Alagoas", AM: "Amazonas", AP: "Amapá", BA: "Bahia", CE: "Ceará",
  DF: "Distrito Federal", ES: "Espírito Santo", GO: "Goiás", MA: "Maranhão", MG: "Minas Gerais",
  MS: "Mato Grosso do Sul", MT: "Mato Grosso", PA: "Pará", PB: "Paraíba", PE: "Pernambuco",
  PI: "Piauí", PR: "Paraná", RJ: "Rio de Janeiro", RN: "Rio Grande do Norte", RO: "Rondônia",
  RR: "Roraima", RS: "Rio Grande do Sul", SC: "Santa Catarina", SE: "Sergipe", SP: "São Paulo",
  TO: "Tocantins",
};

/** Só os 8 dígitos ("68473-000" -> "68473000"); vazio se não for um CEP. */
export function limparCep(valor: string) {
  const digitos = valor.replace(/\D/g, "");
  return digitos.length === 8 ? digitos : "";
}

/** Máscara enquanto digita: "68473000" -> "68473-000". */
export function mascararCep(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function ufDoCep(cep: string): UF | null {
  const limpo = limparCep(cep);
  if (!limpo) return null;
  const prefixo = Number(limpo.slice(0, 5));
  return FAIXAS.find(([de, ate]) => prefixo >= de && prefixo <= ate)?.[2] ?? null;
}

/** Cidade da região atendida pelo WhatsApp (entrega combinada), ou null. */
export function cidadeDaRegiao(cep: string): string | null {
  const limpo = limparCep(cep);
  if (!limpo) return null;
  const prefixo = limpo.slice(0, 5);
  return loja.regiao.find((r) => prefixo >= r.de && prefixo <= r.ate)?.cidade ?? null;
}
