import Link from "next/link";

import { listarColecoes } from "@/lib/catalogo";
import { contact, external, whatsappLink } from "@/lib/site";
import { CartButton } from "./cart-button";
import { InstagramIcon, SearchIcon, UserIcon, WhatsAppIcon } from "./icons";
import { MobileMenu } from "./mobile-menu";

/** Cabeçalho do site atual (Instagram, VELLUTO, WhatsApp), com busca e menu da loja. */
export async function SiteHeader() {
  const [categorias, ocasioes] = await Promise.all([listarColecoes("categoria"), listarColecoes("ocasiao")]);
  const toLink = (c: { handle: string; titulo: string }) => ({
    href: `/colecoes/${c.handle}`,
    label: c.titulo.toLowerCase(),
  });
  const nav = [
    { href: "/categorias", label: "categorias" },
    ...categorias.filter((c) => !c.adulto).map(toLink),
    toLink(ocasioes[0]),
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-wine-900/10 bg-ivory/95 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-2 py-1.5 md:px-6 md:py-3">
          <div className="flex items-center justify-self-start">
            <MobileMenu categorias={categorias.map(toLink)} ocasioes={ocasioes.map(toLink)} />
            <a
              href={contact.instagramUrl}
              {...external}
              aria-label={`${contact.instagramHandle} no Instagram`}
              className="hidden items-center gap-2 text-wine-700 transition-colors hover:text-wine-600 md:flex"
            >
              <InstagramIcon className="size-5" />
              <span className="text-[0.68rem] uppercase tracking-[0.22em]">{contact.instagramHandle}</span>
            </a>
          </div>

          <Link
            href="/"
            aria-label="VELLUTO, página inicial"
            className="pl-[0.38em] font-serif text-[1.65rem] leading-none tracking-[0.38em] text-wine-800 md:text-[2rem]"
          >
            VELLUTO
          </Link>

          <div className="flex items-center justify-self-end md:gap-1">
            <Link
              href="/busca"
              aria-label="Buscar peças"
              className="grid size-11 place-items-center text-wine-700 transition-colors hover:text-wine-600"
            >
              <SearchIcon className="size-5" />
            </Link>
            <a
              href={whatsappLink()}
              {...external}
              aria-label="Fale conosco pelo WhatsApp"
              className="hidden h-11 items-center gap-2 px-2 text-wine-700 transition-colors hover:text-wine-600 md:flex"
            >
              <WhatsAppIcon className="size-5" />
            </a>
            <Link
              href="/conta"
              aria-label="Minha conta"
              className="hidden size-11 place-items-center text-wine-700 transition-colors hover:text-wine-600 md:grid"
            >
              <UserIcon className="size-5" />
            </Link>
            <CartButton />
          </div>
        </div>
      </header>

      <nav aria-label="Coleções" className="border-b border-wine-900/10 bg-ivory">
        <ul className="no-scrollbar mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 md:justify-center md:gap-10">
          {nav.map((link) => (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                className="block py-3 text-[0.66rem] uppercase tracking-[0.22em] text-ink/75 transition-colors hover:text-wine-700"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
