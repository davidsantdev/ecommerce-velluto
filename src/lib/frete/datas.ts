// Datas em dias úteis, no fuso de Belém (sem horário de verão).
// Use só no navegador ou em funções que rodam a cada pedido (nunca na página pré-montada).

/** Feriados nacionais (e o do Pará, 15/08, que afeta a postagem). */
const FIXOS = ["01-01", "04-21", "05-01", "08-15", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
/** Sexta-feira Santa de cada ano. */
const MOVEIS = ["2026-04-03", "2027-03-26", "2028-04-14"];

/** Data "AAAA-MM-DD" de hoje em Belém. */
export function hojeEmBelem(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Belem" }).format(agora);
}

/** Hora atual (0-23) em Belém. */
export function horaEmBelem(agora = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Belem", hour: "numeric", hourCycle: "h23" }).format(agora),
  );
}

function paraData(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

function paraIso(data: Date) {
  return data.toISOString().slice(0, 10);
}

export function ehDiaUtil(iso: string) {
  const dia = paraData(iso).getUTCDay();
  if (dia === 0 || dia === 6) return false;
  return !FIXOS.includes(iso.slice(5)) && !MOVEIS.includes(iso);
}

export function somarDias(iso: string, dias: number) {
  const data = paraData(iso);
  data.setUTCDate(data.getUTCDate() + dias);
  return paraIso(data);
}

/** Avança `dias` dias úteis a partir de `iso` (sem contar o próprio dia). */
export function somarDiasUteis(iso: string, dias: number) {
  let atual = iso;
  let faltam = dias;
  while (faltam > 0) {
    atual = somarDias(atual, 1);
    if (ehDiaUtil(atual)) faltam--;
  }
  return atual;
}

/** Primeiro dia útil em que o pedido começa a ser separado. */
export function inicioDaSeparacao(agora = new Date(), horaLimite = 14) {
  const hoje = hojeEmBelem(agora);
  if (ehDiaUtil(hoje) && horaEmBelem(agora) < horaLimite) return hoje;
  return somarDiasUteis(hoje, 1);
}

const formatoCurto = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
const formatoLongo = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

/** "seg., 24/11" */
export function dataCurta(iso: string) {
  return formatoCurto.format(paraData(iso)).replace(/\.,/, ",");
}

/** "24 de novembro" */
export function dataLonga(iso: string) {
  return formatoLongo.format(paraData(iso));
}

export function diasEntre(deIso: string, ateIso: string) {
  return Math.round((paraData(ateIso).getTime() - paraData(deIso).getTime()) / 86_400_000);
}
