import Link from "next/link";
import { listarColecoes } from "@/lib/catalogo";
import { linkInstagram, linkWhatsApp, site } from "@/lib/site";
import { Logo } from "./logo";

export async function Rodape() {
  const categorias = await listarColecoes("categoria");
  const ocasioes = await listarColecoes("ocasiao");

  return (
    <footer className="mt-16 bg-vinho-escuro pb-24 text-creme md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex">
            <Logo claro />
          </div>
          <p className="text-sm text-nude">Delicada nos detalhes. Atendimento de {site.cidade} ({site.uf}) para todo o Brasil.</p>
        </div>
        <div>
          <h2 className="mb-3 font-serif text-lg">Comprar</h2>
          <ul className="space-y-2 text-sm text-nude">
            {categorias.map((c) => (
              <li key={c.handle}>
                <Link href={`/colecoes/${c.handle}`} className="hover:text-creme">
                  {c.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-serif text-lg">Para cada momento</h2>
          <ul className="space-y-2 text-sm text-nude">
            {ocasioes.map((c) => (
              <li key={c.handle}>
                <Link href={`/colecoes/${c.handle}`} className="hover:text-creme">
                  {c.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-serif text-lg">Fale com a gente</h2>
          <ul className="space-y-2 text-sm text-nude">
            <li>
              <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer" className="hover:text-creme">
                WhatsApp {site.whatsappExibicao}
              </a>
            </li>
            <li>
              <a href={linkInstagram} target="_blank" rel="noopener noreferrer" className="hover:text-creme">
                Instagram @{site.instagram}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 pt-6 text-center text-xs text-nude">
        {site.nome} · {site.cidade} ({site.uf})
      </p>
    </footer>
  );
}
