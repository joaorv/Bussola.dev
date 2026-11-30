import type { Metadata } from "next";
import Link from "next/link";
import { requireLeadAccess } from "@/lib/lead-access";
import { countTopics, getRoadmaps } from "@/lib/roadmaps";
import { ROADMAP_POR_AREA, roadmapIdsForAreas } from "@/lib/roadmap-areas";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Áreas de interesse atendidas por cada roadmap (ex.: "Frontend").
const AREAS_POR_ROADMAP = Object.entries(ROADMAP_POR_AREA).reduce<Record<string, string[]>>(
  (mapa, [area, roadmapId]) => {
    (mapa[roadmapId] ??= []).push(area);
    return mapa;
  },
  {}
);

export const metadata: Metadata = {
  title: "Roadmaps | Bússola.dev",
  description: "Escolha uma trilha de carreira e siga as etapas na ordem certa.",
};

export default async function RoadmapsPage() {
  await requireLeadAccess("/roadmaps");

  // Quem está logado vê primeiro as trilhas das áreas que marcou no perfil.
  const userId = (await getSession())?.user?.id;
  const areas = userId
    ? ((await prisma.user.findUnique({ where: { id: userId }, select: { areasInteresse: true } }))
        ?.areasInteresse ?? [])
    : [];
  const recomendadas = new Set(roadmapIdsForAreas(areas));
  const roadmaps = [...getRoadmaps()].sort(
    (a, b) => Number(recomendadas.has(b.id)) - Number(recomendadas.has(a.id))
  );

  return (
    <>
      <section
        aria-labelledby="roadmaps-title"
        className="bg-night px-gutter py-section-sm text-white"
      >
        <div className="mx-auto w-full max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            Roadmaps
          </p>
          <h1
            id="roadmaps-title"
            className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            Escolha a sua trilha
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Cada roadmap está dividido em etapas, do básico ao avançado. Comece
            pela primeira e avance na ordem.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-gutter py-section-sm lg:py-section">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {roadmaps.map((roadmap) => (
            <li key={roadmap.id}>
              <Link
                href={`/roadmaps/${roadmap.id}`}
                className={`group flex h-full flex-col rounded-lg border bg-surface p-card transition-colors hover:border-brand ${
                  recomendadas.has(roadmap.id) ? "border-accent/50" : "border-border"
                }`}
              >
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {recomendadas.has(roadmap.id) && (
                    <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent-active dark:text-accent-hover">
                      Combina com você
                    </span>
                  )}
                  {(AREAS_POR_ROADMAP[roadmap.id] ?? []).map((area) => (
                    <span
                      key={area}
                      className="rounded-full border border-border bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-muted"
                    >
                      {area}
                    </span>
                  ))}
                </div>
                <h2 className="text-xl font-semibold text-foreground group-hover:text-brand">
                  {roadmap.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-6 text-muted">
                  {roadmap.description}
                </p>
                <p className="mt-6 text-xs text-muted">
                  {roadmap.categories.length} etapas · {countTopics(roadmap)}{" "}
                  tópicos
                </p>
                <span className="mt-4 text-sm font-medium text-brand">
                  Ver roadmap →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
