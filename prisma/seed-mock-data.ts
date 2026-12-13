/**
 * Populate empty content tables with clearly labeled preview records.
 * Leaves existing content and all user accounts unchanged.
 * Run with: npm run db:seed:mock
 */
import { PrismaClient } from "@prisma/client";
import {
  INITIAL_COMUNICADOS,
  INITIAL_EVENTS,
  INITIAL_PROCESSO_AREAS,
  INITIAL_REPOSITORY_DOCS,
} from "../src/data/seed-data";
import type { Member } from "../src/lib/types";

const prisma = new PrismaClient();
const demoPrefix = "Exemplo · ";

const demoMembers: Omit<Member, "id">[] = [
  { name: "Ana Exemplo", role: "Coordenação de Projetos", department: "projetos", departmentName: "Projetos", course: "Administração", semester: "4º semestre", entryDate: "Fev / 2026", hobby: "Leitura e atividades ao ar livre", curiosity: "Gosta de transformar ideias em projetos", status: "Ativo", email: "", phone: "", linkedin: "", documents: [{ id: 1, name: "Exemplo de documento.pdf", type: "Demonstração", date: "01/01/2026", size: "0 KB" }] },
  { name: "Bruno Exemplo", role: "Integrante de Comunicação", department: "marketing", departmentName: "Marketing", course: "Publicidade e Propaganda", semester: "3º semestre", entryDate: "Mar / 2026", hobby: "Fotografia e música", curiosity: "Está aprendendo edição de vídeo", status: "Ativo", email: "", phone: "", linkedin: "", documents: [] },
  { name: "Camila Exemplo", role: "Apoio de Recursos Humanos", department: "rh", departmentName: "Recursos Humanos", course: "Psicologia", semester: "5º semestre", entryDate: "Abr / 2026", hobby: "Café e livros", curiosity: "Interesse em desenvolvimento de equipes", status: "Ativo", email: "", phone: "", linkedin: "", documents: [] },
  { name: "Diego Exemplo", role: "Integrante de Finanças", department: "financeiro", departmentName: "Financeiro", course: "Ciências Contábeis", semester: "2º semestre", entryDate: "Mai / 2026", hobby: "Esportes e jogos de tabuleiro", curiosity: "Gosta de organizar planilhas", status: "Ativo", email: "", phone: "", linkedin: "", documents: [] },
  { name: "Lia Exemplo", role: "Integrante de Projetos", department: "projetos", departmentName: "Projetos", course: "Engenharia Ambiental", semester: "6º semestre", entryDate: "Jun / 2026", hobby: "Jardinagem e cinema", curiosity: "Tem interesse em sustentabilidade", status: "Ativo", email: "", phone: "", linkedin: "", documents: [] },
];

function displayDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR").format(date);
}

function futureDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return { day: new Intl.DateTimeFormat("pt-BR", { day: "2-digit" }).format(date), month: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(date).replace(".", "") };
}

async function main() {
  const created: Record<string, number> = {};

  await prisma.$transaction(async (tx) => {
    if (await tx.member.count() === 0) {
      for (const { documents, ...member } of demoMembers) {
        await tx.member.create({
          data: {
            ...member,
            documents: { create: documents.map(({ id: _id, ...doc }) => doc) },
          },
        });
        created.members = (created.members ?? 0) + 1;
      }
    }

    if (await tx.comunicado.count() === 0) {
      for (const [index, item] of INITIAL_COMUNICADOS.entries()) {
        const date = new Date();
        date.setDate(date.getDate() - index);
        await tx.comunicado.create({ data: {
          title: `${demoPrefix}${item.title}`,
          category: item.category,
          categoryName: item.categoryName,
          date: displayDate(date),
          priority: item.priority,
          author: "Equipe de demonstração",
          authorAvatar: "RH",
          summary: `Registro fictício para testar o mural. ${item.summary}`,
          content: `CONTEÚDO DE DEMONSTRAÇÃO — não representa um comunicado oficial.\n\n${item.content}`,
        } });
        created.comunicados = (created.comunicados ?? 0) + 1;
      }
    }

    if (await tx.event.count() === 0) {
      for (const [index, item] of INITIAL_EVENTS.entries()) {
        const { day, month } = futureDate((index + 1) * 7);
        await tx.event.create({ data: {
          title: `${demoPrefix}${item.title}`,
          day,
          month,
          timeLocation: "Agenda de demonstração",
          tag: "Demonstração",
          isUrgent: false,
          description: `Evento fictício para pré-visualização. ${item.description}`,
        } });
        created.events = (created.events ?? 0) + 1;
      }
    }

    if (await tx.repositoryDoc.count() === 0) {
      for (const item of INITIAL_REPOSITORY_DOCS) {
        await tx.repositoryDoc.create({ data: {
          title: `${demoPrefix}${item.title}`,
          description: "Registro fictício para pré-visualização. Nenhum arquivo real está associado a este exemplo.",
          meta: `DEMONSTRAÇÃO · ${item.meta}`,
          icon: item.icon,
          fileType: item.fileType,
        } });
        created.repositoryDocs = (created.repositoryDocs ?? 0) + 1;
      }
    }

    if (await tx.processoArea.count() === 0) {
      for (const item of INITIAL_PROCESSO_AREAS) {
        await tx.processoArea.create({ data: {
          title: `${demoPrefix}${item.title}`,
          description: `Área fictícia para pré-visualização. ${item.description}`,
          icon: item.icon,
          order: item.order,
        } });
        created.processoAreas = (created.processoAreas ?? 0) + 1;
      }
    }
  });

  const totals = await Promise.all([
    prisma.member.count(), prisma.comunicado.count(), prisma.event.count(),
    prisma.repositoryDoc.count(), prisma.processoArea.count(), prisma.user.count(),
  ]);
  console.log(JSON.stringify({ created, totals: Object.fromEntries(
    ["members", "comunicados", "events", "repositoryDocs", "processoAreas", "users"].map((key, i) => [key, totals[i]])
  ) }));
}

main().catch(() => {
  console.error("Não foi possível preencher os dados de demonstração; a transação foi cancelada.");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
