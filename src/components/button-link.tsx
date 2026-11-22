import Link from "next/link";

import { external } from "@/lib/site";

const variants = {
  gold: "glint-sweep bg-gold-500 text-wine-900 hover:bg-gold-300",
  wine: "glint-sweep bg-wine-700 text-ivory hover:bg-wine-600",
  "outline-gold": "border border-gold-500/60 text-gold-300 hover:border-gold-400 hover:bg-gold-500/10",
  "outline-wine": "border border-wine-700/40 text-wine-700 hover:border-wine-700 hover:bg-wine-700/5",
};

export type ButtonVariant = keyof typeof variants;

/** Classes do botão em cápsula do site (para usar também em <button>). */
export function buttonClasses(variant: ButtonVariant = "wine", className = "") {
  return `inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-[0.7rem] font-medium uppercase tracking-[0.22em] transition-colors ${variants[variant]} ${className}`;
}

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
};

/** Link em forma de botão. Endereços do próprio site abrem na mesma aba; os de fora, em outra. */
export function ButtonLink({ href, variant = "wine", className = "", children }: ButtonLinkProps) {
  const classes = buttonClasses(variant, className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("#")) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} {...external} className={classes}>
      {children}
    </a>
  );
}
