import "server-only";

// Limpeza dos dados que chegam do navegador (nunca confiar no que vem de fora).

export function texto(valor: unknown, max = 200) {
  return typeof valor === "string" ? valor.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
}

export function textoLongo(valor: unknown, max = 600) {
  return typeof valor === "string" ? valor.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
}

export function data(valor: unknown) {
  const t = texto(valor, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t)) ? t : "";
}

export function email(valor: unknown) {
  const t = texto(valor, 160).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) ? t : "";
}

export function cep(valor: unknown) {
  const d = texto(valor, 12).replace(/\D/g, "");
  return d.length === 8 ? d : "";
}

export function inteiro(valor: unknown, min: number, max: number) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}
