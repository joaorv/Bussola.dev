import { NextResponse } from "next/server";
import {
  buscarConteudoRegional,
  lerParametrosRegionais,
  resolverRegiao,
} from "@/lib/conteudo-regional";

// GET /api/conteudo-regional: cursos, empresas, eventos e comunidades perto da
// pessoa, do mais próximo (cidade) ao mais amplo (nacional).
//
// Parâmetros (todos opcionais):
//   estado, cidade  região a usar; sem `estado`, usa a do perfil de quem está
//                   logado; sem nenhuma das duas, devolve só o nacional
//   roadmapId       só o que serve para essa trilha
//   tipo            curso | empresa | evento | comunidade
//   limite          1 a 50 (padrão 12)
//
// Por etapa: GET /api/roadmaps/[id]/etapas/[etapaId]/conteudo-regional.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lido = lerParametrosRegionais(params);
  if (!lido.ok) return NextResponse.json({ error: lido.erro }, { status: 400 });

  try {
    const regiao = await resolverRegiao(lido.regiao);
    const conteudos = await buscarConteudoRegional({
      estado: regiao?.estado ?? null,
      cidade: regiao?.cidade ?? null,
      roadmapId: params.get("roadmapId")?.trim() || undefined,
      tipo: lido.tipo,
      limite: lido.limite,
    });

    return NextResponse.json({ local: regiao, conteudos });
  } catch (error) {
    console.error("Erro ao buscar conteúdo regional:", error);
    return NextResponse.json(
      { error: "Não foi possível carregar o conteúdo regional." },
      { status: 500 }
    );
  }
}
