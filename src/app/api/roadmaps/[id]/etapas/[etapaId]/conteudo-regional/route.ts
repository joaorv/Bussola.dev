import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buscarConteudoRegional,
  lerParametrosRegionais,
  resolverRegiao,
} from "@/lib/conteudo-regional";

type Contexto = RouteContext<"/api/roadmaps/[id]/etapas/[etapaId]/conteudo-regional">;

// GET /api/roadmaps/[id]/etapas/[etapaId]/conteudo-regional: cursos,
// empresas, eventos e comunidades ligados a uma etapa da trilha, do mais
// perto da pessoa (cidade) ao mais amplo (nacional).
//
// Aceita os mesmos parâmetros de GET /api/conteudo-regional: estado, cidade
// (sem eles, usa o perfil de quem está logado), tipo e limite.
export async function GET(request: Request, contexto: Contexto) {
  const { id, etapaId } = await contexto.params;
  const lido = lerParametrosRegionais(new URL(request.url).searchParams);
  if (!lido.ok) return NextResponse.json({ error: lido.erro }, { status: 400 });

  try {
    const etapa = await prisma.etapa.findFirst({
      where: { id: etapaId, roadmapId: id },
      select: { id: true, nome: true, ordem: true },
    });

    if (!etapa) {
      return NextResponse.json(
        { error: "Etapa não encontrada neste roadmap." },
        { status: 404 }
      );
    }

    const regiao = await resolverRegiao(lido.regiao);
    const conteudos = await buscarConteudoRegional({
      estado: regiao?.estado ?? null,
      cidade: regiao?.cidade ?? null,
      etapaId: etapa.id,
      tipo: lido.tipo,
      limite: lido.limite,
    });

    return NextResponse.json({ roadmapId: id, etapa, local: regiao, conteudos });
  } catch (error) {
    console.error("Erro ao buscar conteúdo regional da etapa:", error);
    return NextResponse.json(
      { error: "Não foi possível carregar o conteúdo regional da etapa." },
      { status: 500 }
    );
  }
}
