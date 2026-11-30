"use client"; // Error boundaries precisam ser Client Components.

import { useEffect } from "react";
import "./globals.css";

// Último recurso: erro no próprio layout raiz (header, providers...). Substitui
// o layout inteiro, por isso declara <html> e <body> e importa o CSS global.
// Fica propositalmente simples, sem depender de outros componentes do app.
export default function ErroGlobal({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen items-center justify-center bg-night px-6 font-sans text-white antialiased">
        <title>Algo deu errado | Bússola.dev</title>
        <main className="flex max-w-lg flex-col items-start">
          <p className="font-mono text-sm font-semibold tracking-widest text-accent">ERRO</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            A Bússola.dev teve um problema.
          </h1>
          <p className="mt-4 leading-7 text-white/70">
            Algo falhou ao carregar o site. Tente de novo; se não resolver,
            volte em alguns minutos.
          </p>
          {error.digest && (
            <p className="mt-3 text-sm text-white/50">
              Código do erro: <code className="font-mono text-white/70">{error.digest}</code>
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-md bg-accent px-7 font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Tentar de novo
            </button>
            {/* <a> e não <Link>: com o layout quebrado, melhor recarregar tudo. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="inline-flex h-12 items-center justify-center rounded-md border border-white/25 px-7 font-medium text-white transition-colors hover:bg-white/10"
            >
              Voltar para o início
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
