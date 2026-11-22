import Link from "next/link";
import { site } from "@/lib/site";

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${site.nome}, página inicial`}
      className={`flex flex-col items-center leading-none ${claro ? "text-creme" : "text-tinta"}`}
    >
      <span className="font-serif text-[1.65rem] font-medium tracking-[0.32em] uppercase">
        {site.marca}
      </span>
      <span
        className={`mt-1 text-[0.58rem] tracking-[0.2em] uppercase ${claro ? "text-nude" : "text-suave"}`}
      >
        {site.assinatura}
      </span>
    </Link>
  );
}
