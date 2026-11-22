"use client";

import Link from "next/link";

import { buttonClasses } from "@/components/button-link";
import { useMinhasListas } from "@/lib/favoritos";

/** Se a noiva já criou uma lista neste aparelho, mostra o atalho para ela. */
export function MinhasListasAtalho() {
  const [listas] = useMinhasListas();
  const lista = listas[0];
  if (!lista) return null;
  return (
    <Link href={`/cha-de-lingerie/lista/${lista.id}/editar#${lista.segredo}`} className={buttonClasses("outline-wine")}>
      abrir a lista de {lista.noiva}
    </Link>
  );
}
