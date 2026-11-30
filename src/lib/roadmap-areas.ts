// Roadmap de cada área de interesse (as mesmas opções do cadastro e do perfil,
// em `areasPredefinidas`). Cada área tem uma trilha própria; áreas fora da
// lista (ex.: "Outro" preenchido à mão) caem na lista com todos os roadmaps.
// Fica fora de roadmaps.ts para componentes client não carregarem o JSON.
export const ROADMAP_POR_AREA: Record<string, string> = {
  "Desenvolvimento Web": "desenvolvedor-fullstack",
  "Desenvolvimento Mobile": "desenvolvedor-mobile",
  Backend: "desenvolvedor-backend",
  Frontend: "desenvolvedor-frontend",
  "Banco de Dados": "administrador-de-banco-de-dados",
  DevOps: "engenheiro-devops",
  "Dados e IA": "analista-de-dados",
  "Segurança": "analista-de-seguranca",
};

// Com várias áreas marcadas, leva ao roadmap da primeira que tiver
// correspondência (na ordem em que foram marcadas).
export function roadmapIdForAreas(areas: string[]): string | undefined {
  return areas.map((area) => ROADMAP_POR_AREA[area]).find(Boolean);
}

// Todos os roadmaps que combinam com as áreas marcadas, sem repetir.
export function roadmapIdsForAreas(areas: string[]): string[] {
  return [...new Set(areas.map((area) => ROADMAP_POR_AREA[area]).filter(Boolean))];
}

export function roadmapHrefForAreas(areas: string[]): string {
  const id = roadmapIdForAreas(areas);
  return id ? `/roadmaps/${id}` : "/roadmaps";
}
