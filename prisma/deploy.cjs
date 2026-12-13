const { readFileSync } = require("node:fs");
const path = require("node:path");
const { PrismaClient, Prisma } = require("@prisma/client");

// Apenas os arquivos de estrutura desta versão. Não executar dados de exemplo,
// scripts de recuperação de vínculos ou outros arquivos encontrados na pasta.
const updates = [
  "20261213-assinaturas.sql",
  "20261213-eventos-ano.sql",
  "20261213-processo-seletivo.sql",
  "20261213-campos-integrante.sql",
];

async function deploy() {
  if (process.env.VERCEL !== "1" || process.env.VERCEL_ENV !== "production") return;
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL ausente na produção.");

  const scripts = updates.map(file => readFileSync(path.join(__dirname, "updates", file), "utf8"));
  const prisma = new PrismaClient();
  try {
    await prisma.$transaction(async tx => {
      await tx.$executeRaw`SET LOCAL lock_timeout = '5s'`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(20261213, 1)`;
      for (const sql of scripts) await tx.$executeRaw(Prisma.raw(sql));
    }, { timeout: 30000 });
    console.log("Estrutura de assinaturas, agenda, vagas e integrantes conferida.");
  } finally {
    await prisma.$disconnect();
  }
}

deploy().catch(error => {
  console.error("A atualização do banco falhou. Publicação interrompida.", error.code ?? error.name);
  process.exitCode = 1;
});
