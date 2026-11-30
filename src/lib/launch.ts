// Data de lançamento: a partir dela o cron envia o e-mail de lançamento para
// quem entrou na antiga lista de espera.
export const LAUNCH_DATE =
  process.env.NEXT_PUBLIC_LAUNCH_DATE ?? "2026-11-30T00:00:00-03:00";
