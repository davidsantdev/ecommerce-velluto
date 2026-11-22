import { ButtonLink } from "@/components/button-link";
import { Emblem } from "@/components/emblem";
import { SectionTitle } from "@/components/section-title";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <h1 className="sr-only">Página não encontrada</h1>
      <Emblem draw className="h-28 text-gold-600" />
      <div className="mt-8">
        <SectionTitle script="ops," title="não achamos" />
      </div>
      <p className="mt-6 text-sm leading-relaxed text-ink/70 md:text-base">
        essa peça saiu da vitrine, ou o link mudou de lugar.
      </p>
      <ButtonLink href="/" className="mt-8">
        voltar ao início
      </ButtonLink>
    </div>
  );
}
