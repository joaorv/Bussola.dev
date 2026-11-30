import type { Metadata } from "next";
import Link from "next/link";
import {
  BOTAO_PRINCIPAL,
  LinkInicio,
  PaginaDeStatus,
} from "@/components/erro/PaginaDeStatus";

export const metadata: Metadata = { title: "Página não encontrada | Bússola.dev" };

// 404 do app todo: vale para URLs que não existem e para qualquer notFound()
// sem um not-found.tsx mais específico.
export default function NaoEncontrada() {
  return (
    <PaginaDeStatus
      codigo="ERRO 404"
      titulo="Essa rota não está no mapa."
      descricao={
        <p>
          A página que você procurou não existe ou mudou de endereço. Confira
          o link ou volte para um caminho conhecido.
        </p>
      }
    >
      <Link href="/roadmaps" className={BOTAO_PRINCIPAL}>
        Ver roadmaps
      </Link>
      <LinkInicio />
    </PaginaDeStatus>
  );
}
