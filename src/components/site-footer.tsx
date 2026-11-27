import Link from "next/link";

import { listarColecoes } from "@/lib/catalogo";
import { cssVars, reveal } from "@/lib/motion";
import { contact, external, natal, whatsappLink } from "@/lib/site";
import { Emblem } from "./emblem";
import { InstagramIcon, WhatsAppIcon } from "./icons";
import { NewsletterForm } from "./newsletter-form";
import { Snowfall } from "./natal";
import { PreferenciasCookies } from "./tracking";
import { Divider } from "./ornaments";
import { Wave } from "./wave";

export async function SiteFooter() {
  const [categorias, ocasioes] = await Promise.all([listarColecoes("categoria"), listarColecoes("ocasiao")]);

  return (
    <footer
      id="contato"
      aria-labelledby="contato-titulo"
      className="grain light-sweep mt-10 bg-wine-900 pb-20 text-blush md:mt-16 md:pb-0"
      style={cssVars({ "--sweep-delay": "6s" })}
    >
      <Wave position="top" />
      <Snowfall count={22} seed={41} className="inset-x-0 top-12 bottom-0 md:top-20" />
      <div className="relative mx-auto max-w-6xl px-4 pt-24 pb-10 md:px-6 md:pt-34">
        {/* O emblema se desenha quando o rodapé aparece. */}
        <div {...reveal("fade")} className="flex flex-col items-center text-center">
          <Emblem draw shine className="h-24 text-gold-500 md:h-28" title="VELLUTO" />
          <p
            className="shine-text mt-6 pl-[0.4em] font-serif text-4xl leading-none tracking-[0.4em] md:text-5xl"
            style={cssVars({ "--shine-delay": "2.8s" })}
          >
            VELLUTO
          </p>
          <p className="mt-4 text-[0.58rem] uppercase tracking-[0.38em] md:text-[0.66rem]">
            lingerie • sleepwear • swimwear
          </p>
          <Divider animate className="mt-6 text-gold-500" style={cssVars({ "--d": "1.2s" })} />
        </div>

        <h2
          id="contato-titulo"
          {...reveal("blur", 200)}
          className="mt-12 text-center font-serif text-3xl font-light text-ivory italic md:text-4xl"
        >
          vamos conversar?
        </h2>

        <ul className="mt-10 grid gap-10 text-center md:grid-cols-3 md:gap-6">
          <li {...reveal("up", 300)}>
            <p className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-400">WhatsApp</p>
            <a
              href={whatsappLink()}
              {...external}
              className="mt-3 inline-flex items-center gap-2.5 font-serif text-2xl text-ivory transition-colors hover:text-gold-300"
            >
              <WhatsAppIcon className="size-5 text-gold-500" />
              {contact.whatsappDisplay}
            </a>
          </li>
          <li {...reveal("up", 420)}>
            <p className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-400">instagram</p>
            <a
              href={contact.instagramUrl}
              {...external}
              className="mt-3 inline-flex items-center gap-2.5 font-serif text-2xl text-ivory transition-colors hover:text-gold-300"
            >
              <InstagramIcon className="size-5 text-gold-500" />
              {contact.instagramHandle}
            </a>
          </li>
          <li {...reveal("up", 540)}>
            <p className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-400">de onde somos</p>
            <p className="mt-3 font-serif text-2xl text-ivory">{contact.city}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-blush/70">
              {contact.state} · enviamos para todo o Brasil
            </p>
          </li>
        </ul>

        <section
          aria-labelledby="novidades-titulo"
          {...reveal("fade", 200)}
          className="mx-auto mt-14 max-w-xl border-t border-gold-500/15 pt-10 text-center"
        >
          <p className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-400">por e-mail</p>
          <h3 id="novidades-titulo" className="mt-3 font-serif text-2xl text-ivory italic md:text-3xl">
            receba as novidades
          </h3>
          <p className="mt-2 text-sm text-blush/80">Lançamentos, peças que voltaram e promoções. Sem exagero.</p>
          <NewsletterForm tema="escuro" origem="rodape" className="mt-6 text-left" />
        </section>

        <nav
          aria-label="Coleções, ocasiões e ajuda"
          {...reveal("fade", 200)}
          className="mt-14 grid gap-8 border-t border-gold-500/15 pt-10 text-center md:grid-cols-3"
        >
          <FooterLinks
            title="coleções"
            links={categorias.map((c) => ({ href: `/colecoes/${c.handle}`, label: c.titulo.toLowerCase() }))}
          />
          <FooterLinks
            title="para cada momento"
            links={ocasioes.map((c) => ({ href: `/colecoes/${c.handle}`, label: c.titulo.toLowerCase() }))}
          />
          <FooterLinks
            title="ajuda"
            links={[
              { href: "/guia-de-medidas", label: "guia de medidas" },
              { href: "/entregas-e-prazos", label: "entregas e prazos" },
              { href: "/trocas-e-devolucoes", label: "trocas e devoluções" },
              { href: "/perguntas-frequentes", label: "perguntas frequentes" },
              { href: "/cha-de-lingerie", label: "lista do chá" },
              { href: "/conta", label: "minha conta" },
              { href: "/sobre", label: "sobre a VELLUTO" },
            ]}
          />
        </nav>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-gold-500/15 pt-6 text-[0.58rem] uppercase tracking-[0.24em] text-blush/60">
          <span>© VELLUTO · delicada nos detalhes.{natal.ativo && " · boas festas."}</span>
          <Link href="/privacidade" className="hover:text-gold-300">
            privacidade
          </Link>
          <Link href="/termos" className="hover:text-gold-300">
            termos de uso
          </Link>
          <PreferenciasCookies className="uppercase tracking-[0.24em] hover:text-gold-300" />
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="text-[0.62rem] uppercase tracking-[0.3em] text-gold-400">{title}</p>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="font-serif text-lg text-blush transition-colors hover:text-gold-300">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
