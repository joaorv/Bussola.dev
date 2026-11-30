import type { Metadata } from "next";
import Link from "next/link";
import {
  BOTAO_PRINCIPAL,
  LinkInicio,
  PaginaDeStatus,
} from "@/components/erro/PaginaDeStatus";

export const metadata: Metadata = { title: "Trilha não encontrada | Bússola.dev" };

// Quando o id da URL não corresponde a nenhuma trilha (notFound() na página).
export default function TrilhaNaoEncontrada() {
  return (
    <PaginaDeStatus
      codigo="ERRO 404"
      titulo="Não encontramos essa trilha."
      descricao={
        <p>
          Ela pode ter mudado de nome ou o link está incompleto. Todas as
          trilhas disponíveis estão na lista de roadmaps.
        </p>
      }
    >
      <Link href="/roadmaps" className={BOTAO_PRINCIPAL}>
        Ver todos os roadmaps
      </Link>
      <LinkInicio />
    </PaginaDeStatus>
  );
}
