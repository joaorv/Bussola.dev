import {
  MODALIDADE_LABELS,
  TIPO_LABELS,
  type ConteudoPertoDeVoce,
} from "@/lib/conteudo-regional";
import { ondeFica } from "./PertoDeVoce";

type Props = {
  etapaNome: string;
  conteudos: ConteudoPertoDeVoce[];
};

// Painel "Onde estudar" dentro de cada etapa da trilha: cursos, comunidades e
// outros conteúdos ligados àquela etapa, do mais perto da pessoa ao mais
// amplo. Sem conteúdo para a etapa, não aparece.
export function ConteudoDaEtapa({ etapaNome, conteudos }: Props) {
  if (conteudos.length === 0) return null;

  return (
    <section
      aria-label={`Onde estudar: ${etapaNome}`}
      className="mt-6 rounded-lg border border-border bg-surface p-4 sm:p-5"
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          className="h-4 w-4 text-accent"
        >
          <path d="M10.75 16.82A7.462 7.462 0 0115 15.5c.71 0 1.396.098 2.046.282A.75.75 0 0018 15.06v-11a.75.75 0 00-.546-.721A9.006 9.006 0 0015 3a8.963 8.963 0 00-4.25 1.065V16.82zM9.25 4.065A8.963 8.963 0 005 3c-.85 0-1.673.118-2.454.339A.75.75 0 002 4.06v11a.75.75 0 00.954.721A7.506 7.506 0 015 15.5c1.579 0 3.042.487 4.25 1.32V4.065z" />
        </svg>
        Onde estudar esta etapa
      </h3>

      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {conteudos.map((item) => {
          const corpo = (
            <>
              <span className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 font-medium text-brand">
                  {TIPO_LABELS[item.tipo]}
                </span>
                {item.alcance === "cidade" && (
                  <span className="rounded-full border border-success/40 bg-success/10 px-2 py-0.5 font-medium text-success-active dark:text-success-hover">
                    Na sua cidade
                  </span>
                )}
                {item.gratuito && (
                  <span className="rounded-full border border-border bg-ink-100 px-2 py-0.5 font-medium text-muted">
                    Gratuito
                  </span>
                )}
              </span>
              <span className="mt-2 flex items-start justify-between gap-2 text-sm font-semibold text-foreground">
                {item.titulo}
                {item.url && (
                  <span aria-hidden="true" className="text-muted transition-colors group-hover:text-brand">
                    ↗
                  </span>
                )}
              </span>
              <span className="mt-0.5 text-xs text-muted">
                {ondeFica(item)}
                {item.modalidade !== "online" && <> · {MODALIDADE_LABELS[item.modalidade]}</>}
              </span>
              <span className="mt-2 line-clamp-2 text-xs leading-5 text-(--color-ink-700)">
                {item.descricao}
              </span>
            </>
          );

          return (
            <li key={item.id}>
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col rounded-md border border-border bg-background p-3 transition-colors hover:border-brand/50"
                >
                  {corpo}
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              ) : (
                <div className="flex h-full flex-col rounded-md border border-border bg-background p-3">
                  {corpo}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
