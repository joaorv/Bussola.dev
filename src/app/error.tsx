"use client"; // Error boundaries precisam ser Client Components.

import { useEffect } from "react";
import {
  BOTAO_PRINCIPAL,
  LinkInicio,
  PaginaDeStatus,
} from "@/components/erro/PaginaDeStatus";

// Erro inesperado em qualquer página. Fica abaixo do layout raiz, então o
// header e o footer continuam na tela. Em produção, erros de Server Components
// chegam sem a mensagem original, só com o `digest`, que aparece nos logs do
// servidor.
export default function Erro({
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
    <PaginaDeStatus
      codigo="ERRO"
      titulo="Algo saiu da rota."
      descricao={
        <>
          <p>
            Não conseguimos carregar esta página agora. Pode ter sido uma
            falha momentânea: tente de novo em alguns segundos.
          </p>
          {error.digest && (
            <p className="mt-3 text-sm text-white/50">
              Se o problema continuar, envie este código para a equipe:{" "}
              <code className="font-mono text-white/70">{error.digest}</code>
            </p>
          )}
        </>
      }
    >
      <button type="button" onClick={() => retry()} className={BOTAO_PRINCIPAL}>
        Tentar de novo
      </button>
      <LinkInicio />
    </PaginaDeStatus>
  );
}
