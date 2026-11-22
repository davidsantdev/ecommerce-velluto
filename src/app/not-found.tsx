import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs tracking-[0.3em] text-suave uppercase">Página não encontrada</p>
      <h1 className="mt-3 font-serif text-4xl">Essa peça saiu da vitrine</h1>
      <p className="mt-3 text-suave">O link pode estar errado ou a página mudou de lugar.</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center bg-vinho px-7 text-sm tracking-widest text-creme uppercase"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
