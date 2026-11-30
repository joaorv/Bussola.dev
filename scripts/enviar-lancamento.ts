// Envia o e-mail de lançamento, da sua máquina, para os leads do banco que
// ainda não receberam. Usa DATABASE_URL, GMAIL_USER e GMAIL_APP_PASSWORD do .env.
//
//   npx tsx scripts/enviar-lancamento.ts                        só lista, não envia
//   npx tsx scripts/enviar-lancamento.ts --teste=voce@gmail.com envia só para esse endereço
//   npx tsx scripts/enviar-lancamento.ts --enviar               envia para todos os pendentes
//
// Marca emailLancamentoEnviadoEm a cada envio, como o cron: rodar de novo não
// repete. Não rode ao mesmo tempo que o cron (00:00) nem em dois terminais.

import "dotenv/config";
import nodemailer from "nodemailer";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { emailLancamento } from "../src/lib/emails/lancamento";

// Fixo de propósito: no .env local o NEXTAUTH_URL é localhost.
const SITE_URL = "https://bussola-dev.vercel.app";
const MAX_FALHAS_SEGUIDAS = 3;

const usuario = process.env.GMAIL_USER?.trim();
const senha = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
const connectionString = process.env.DATABASE_URL;

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: { user: usuario, pass: senha },
});

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function enviar(para: string, nome: string, areasInteresse: string[]) {
  const { assunto, texto, html } = emailLancamento({ nome, areasInteresse, siteUrl: SITE_URL });

  await mailer.sendMail({
    from: `"Bússola.dev" <${usuario}>`,
    to: para,
    subject: assunto,
    text: texto,
    html,
    list: {
      unsubscribe: {
        url: `mailto:${usuario}?subject=Remover da lista`,
        comment: "Remover da lista",
      },
    },
  });
}

async function main() {
  const args = process.argv.slice(2);
  const teste = args.find((a) => a.startsWith("--teste="))?.slice("--teste=".length);
  const enviarTodos = args.includes("--enviar");

  // Um erro de digitação não pode virar outro modo.
  const invalido = args.find((a) => a !== "--enviar" && !a.startsWith("--teste="));
  if (invalido || (args.length > 0 && !enviarTodos && !teste) || (enviarTodos && teste)) {
    throw new Error("Use sem argumentos, com --teste=email ou com --enviar.");
  }
  if ((teste || enviarTodos) && (!usuario || !senha)) {
    throw new Error("Preencha GMAIL_USER e GMAIL_APP_PASSWORD no .env.");
  }

  if (teste) {
    await enviar(teste, "Fulano de Tal", ["Desenvolvimento Web", "Backend"]);
    console.log(`Teste enviado para ${teste}.`);
    return;
  }

  if (!connectionString) throw new Error("Preencha DATABASE_URL no .env.");

  const total = await prisma.lead.count();
  const leads = await prisma.lead.findMany({
    where: { emailLancamentoEnviadoEm: null },
    orderBy: { id: "asc" },
    select: { id: true, nome: true, email: true, areasInteresse: true },
  });

  console.log(`Banco: ${new URL(connectionString).host}`);
  console.log(`Leads: ${total} | já receberam: ${total - leads.length} | pendentes: ${leads.length}`);

  if (!enviarTodos) {
    for (const lead of leads) console.log(`  ${lead.id}  ${lead.email}  (${lead.nome})`);
    console.log("Nada foi enviado. Para enviar, rode com --enviar.");
    return;
  }
  if (leads.length === 0) return;

  await mailer.verify(); // Falha aqui, antes do primeiro envio, se o login estiver errado.

  let enviados = 0;
  let falhas = 0;
  let falhasSeguidas = 0;

  for (const lead of leads) {
    try {
      await enviar(lead.email, lead.nome, lead.areasInteresse);
    } catch (error) {
      falhas++;
      falhasSeguidas++;
      console.error(`✗ ${lead.email}:`, error instanceof Error ? error.message : error);
      if (falhasSeguidas >= MAX_FALHAS_SEGUIDAS) {
        console.error("Várias falhas seguidas (limite do Gmail?). Parando.");
        break;
      }
      continue;
    }

    enviados++;
    falhasSeguidas = 0;

    try {
      await prisma.lead.update({
        where: { id: lead.id },
        data: { emailLancamentoEnviadoEm: new Date() },
      });
    } catch (error) {
      // Continuar geraria mais envios sem registro, e todos se repetiriam depois.
      console.error(
        `${lead.email} (lead ${lead.id}) RECEBEU, mas não foi marcado no banco. ` +
          "Marque na mão antes de rodar de novo. Parando."
      );
      console.error(error);
      falhas++;
      break;
    }

    console.log(`✓ ${enviados}/${leads.length} ${lead.email}`);
  }

  console.log(`Enviados: ${enviados} | erros: ${falhas} | pendentes restantes: ${leads.length - enviados}`);
  if (falhas > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error("Erro:", error instanceof Error ? error.message : error, error?.code ?? "");
    process.exitCode = 1;
  })
  .finally(async () => {
    mailer.close();
    await prisma.$disconnect();
  });
