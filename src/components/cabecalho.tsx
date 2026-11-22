import Link from "next/link";
import { listarColecoes } from "@/lib/catalogo";
import { Logo } from "./logo";
import { MenuCelular } from "./menu-celular";
import { IconeBusca } from "./icones";

export async function Cabecalho() {
  const categorias = await listarColecoes("categoria");
  const links = categorias.map((c) => ({ href: `/colecoes/${c.handle}`, rotulo: c.titulo }));

  return (
    <header className="sticky top-0 z-30 border-b border-linha bg-creme/95 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4">
        <div className="flex items-center">
          <MenuCelular links={links} />
        </div>
        <Logo />
        <div className="flex items-center justify-end">
          <Link
            href="/busca"
            aria-label="Buscar"
            className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-creme-escuro"
          >
            <IconeBusca />
          </Link>
        </div>
      </div>
      <nav aria-label="Categorias" className="hidden border-t border-linha md:block">
        <ul className="mx-auto flex max-w-6xl justify-center gap-8 px-4 text-sm tracking-wide">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="block py-3 hover:text-vinho">
                {l.rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
