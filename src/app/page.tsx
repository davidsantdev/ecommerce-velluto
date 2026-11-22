import Link from "next/link";
import { listarColecoes, maisVendidos } from "@/lib/catalogo";
import { linkInstagram, linkWhatsApp, site } from "@/lib/site";
import { ProdutoCard } from "@/components/produto-card";
import { IconeCaminhao, IconeConversa, IconeRegua, IconeTroca } from "@/components/icones";

export default async function Inicio() {
  const [categorias, ocasioes, destaques] = await Promise.all([
    listarColecoes("categoria"),
    listarColecoes("ocasiao"),
    maisVendidos(),
  ]);
  // Sexshop não aparece na página inicial (ela recebe tráfego de anúncios).
  const vitrine = categorias.filter((c) => !c.adulto);

  return (
    <>
      <section className="bg-vinho text-creme">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="text-xs tracking-[0.3em] text-nude uppercase">Delicada nos detalhes</p>
          <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[1.05] md:text-6xl">
            {site.frase}
          </h1>
          <p className="mt-5 max-w-md text-nude">
            Renda, bordado e cetim para o dia a dia, para presentear e para o seu grande dia.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/colecoes/lingerie"
              className="inline-flex h-12 items-center bg-creme px-7 text-sm tracking-widest text-vinho uppercase hover:bg-white"
            >
              Ver lingerie
            </Link>
            <Link
              href="/colecoes/cha-de-lingerie"
              className="inline-flex h-12 items-center border border-creme/60 px-7 text-sm tracking-widest uppercase hover:bg-creme/10"
            >
              Chá de lingerie
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="font-serif text-3xl">Coleções</h2>
        <ul className="-mx-4 mt-5 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-5 md:px-0">
          {vitrine.map((c) => (
            <li key={c.handle} className="w-40 shrink-0 snap-start md:w-auto">
              <Link href={`/colecoes/${c.handle}`} className="group block">
                <div
                  className="grid aspect-[4/5] place-items-end p-3"
                  style={{ background: `linear-gradient(160deg, ${c.tom}22, ${c.tom}aa)` }}
                >
                  <span className="font-serif text-xl text-white drop-shadow">{c.titulo}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-3xl">Mais vendidos</h2>
          <Link href="/colecoes/lingerie" className="text-sm text-vinho underline underline-offset-4">
            Ver tudo
          </Link>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {destaques.map((p) => (
            <li key={p.handle}>
              <ProdutoCard produto={p} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <h2 className="font-serif text-3xl">Para cada momento</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {ocasioes.map((c) => (
            <li key={c.handle}>
              <Link
                href={`/colecoes/${c.handle}`}
                className="flex h-full flex-col justify-between border border-linha bg-white/50 p-4 hover:border-vinho"
              >
                <span className="block size-8 rounded-full" style={{ background: c.tom }} />
                <span className="mt-6 block font-serif text-xl leading-tight">{c.titulo}</span>
                <span className="mt-1 block text-xs text-suave">{c.descricao}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <ul className="grid grid-cols-2 gap-6 border-y border-linha py-8 md:grid-cols-4">
          <Garantia icone={<IconeCaminhao />} titulo="Pronta entrega" texto="Peças em estoque saem em até 2 dias úteis." />
          <Garantia icone={<IconeRegua />} titulo="Guia de medidas" texto="Tabela e dicas em cada peça para acertar o tamanho." />
          <Garantia icone={<IconeTroca />} titulo="7 dias para desistir" texto="Comprou pela internet e mudou de ideia? É seu direito." />
          <Garantia icone={<IconeConversa />} titulo="Atendimento de verdade" texto="Tire dúvidas com a gente pelo WhatsApp." />
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14">
        <div className="grid gap-6 bg-creme-escuro p-6 md:grid-cols-2 md:p-10">
          <div>
            <h2 className="font-serif text-3xl">Mora em {site.cidade} ou região?</h2>
            <p className="mt-3 text-suave">
              Peça direto pelo WhatsApp: a gente confere a peça e o tamanho e combina a entrega com você.
            </p>
          </div>
          <div className="flex flex-col justify-center gap-3 sm:flex-row md:justify-end">
            <a
              href={linkWhatsApp(`Oi! Sou de ${site.cidade} ou região e queria fazer um pedido.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center bg-vinho px-7 text-sm tracking-widest text-creme uppercase hover:bg-vinho-escuro"
            >
              Pedir pelo WhatsApp
            </a>
            <a
              href={linkInstagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center border border-tinta/30 px-7 text-sm tracking-widest uppercase hover:border-vinho"
            >
              @{site.instagram}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function Garantia({ icone, titulo, texto }: { icone: React.ReactNode; titulo: string; texto: string }) {
  return (
    <li className="flex flex-col gap-2">
      <span className="text-vinho">{icone}</span>
      <span className="font-medium">{titulo}</span>
      <span className="text-sm text-suave">{texto}</span>
    </li>
  );
}
