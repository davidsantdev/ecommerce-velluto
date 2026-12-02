import { reveal } from "@/lib/motion";
import { Visualizador3D } from "../sacola-3d/visualizador";
import { SectionTitle } from "../section-title";

/** Logo depois das caixas de produtos: as sacolas personalizadas em 3D, para girar e aproximar. */
export function Sacolas3D() {
  return (
    <section id="sacolas" aria-labelledby="sacolas-titulo" className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 pt-16 md:px-6 md:pt-24">
        <SectionTitle id="sacolas-titulo" script="nossas" title="sacolas" />
        <p
          {...reveal("up", 300)}
          className="mx-auto mt-6 max-w-md text-center text-sm leading-relaxed text-ink/70 md:text-base"
        >
          sacolas personalizadas VELLUTO. gire, aproxime e veja cada detalhe de perto.
        </p>
        <Visualizador3D />
      </div>
    </section>
  );
}
