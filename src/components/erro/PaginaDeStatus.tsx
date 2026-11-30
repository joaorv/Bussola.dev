import type { ReactNode } from "react";
import Link from "next/link";
import { CompassRose } from "@/components/home/CompassRose";

// Base visual das páginas de 404 e de erro: faixa escura com a bússola, o
// código, a mensagem e as ações. Sem hooks nem dados, então serve tanto para
// Server Components (not-found) quanto para Client Components (error).
export function PaginaDeStatus({
  codigo,
  titulo,
  descricao,
  children,
}: {
  codigo: string;
  titulo: string;
  descricao: ReactNode;
  // Ações (botões/links), com os estilos BOTAO_PRINCIPAL e BOTAO_SECUNDARIO.
  children: ReactNode;
}) {
  return (
    <section className="relative isolate flex flex-1 items-center overflow-hidden bg-night text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_80%_40%,rgba(78,127,203,0.2),transparent_70%)]"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-gutter py-section-sm lg:grid-cols-[1.2fr_1fr] lg:py-section">
        <div className="flex min-w-0 flex-col items-start">
          <p className="font-mono text-sm font-semibold tracking-widest text-accent">{codigo}</p>
          <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {titulo}
          </h1>
          <div className="mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
            {descricao}
          </div>
          <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">{children}</div>
        </div>
        <div aria-hidden="true" className="hidden justify-center opacity-80 lg:flex">
          <CompassRose className="compass-art w-full max-w-xs" />
        </div>
      </div>
    </section>
  );
}

export const BOTAO_PRINCIPAL =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-md bg-accent px-7 text-base font-medium text-white shadow-lg shadow-accent/20 transition-colors hover:bg-accent-hover active:bg-accent-active";

export const BOTAO_SECUNDARIO =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-md border border-white/25 px-7 text-base font-medium text-white transition-colors hover:border-white/50 hover:bg-white/10";

export function LinkInicio() {
  return (
    <Link href="/" className={BOTAO_SECUNDARIO}>
      Voltar para o início
    </Link>
  );
}
