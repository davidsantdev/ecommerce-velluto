// Estampas das sacolas. Fica separado da arte para os botões não carregarem os desenhos das letras.

export type Estampa = "noiva" | "casada";

export const ESTAMPAS: { id: Estampa; nome: string; descricao: string }[] = [
  { id: "noiva", nome: "era de noiva", descricao: "Na minha era de noiva" },
  { id: "casada", nome: "fada casada", descricao: "Safada, cansada: fada casada" },
];
