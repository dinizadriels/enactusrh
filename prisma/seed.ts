/**
 * Seed completo do banco de dados PostgreSQL — RH Enactus UniMetrocamp
 * Executa com: npx tsx prisma/seed.ts (ou npm run db:seed)
 *
 * Popula:
 * 1. Usuários do sistema (autenticação com bcrypt)
 * 2. Membros e documentos individuais
 * 3. Comunicados e avisos oficiais
 * 4. Calendário de eventos e reuniões
 * 5. Modelos e documentos oficiais
 * 6. Áreas com vagas
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  INITIAL_MEMBERS,
  INITIAL_COMUNICADOS,
  INITIAL_EVENTS,
} from "../src/data/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed completo do banco de dados PostgreSQL (rh_enactus)...\n");

  // ============================================================
  // 1. USUÁRIOS DO SISTEMA
  // ============================================================
  console.log("👤 [1/6] Semeando Usuários do Sistema...");
  const users = [
    {
      email: "camilly.meira@enactus.org.br",
      username: "camilly.meira",
      name: "Camilly Meira",
      password: "270361Cc",
      role: "Diretora de Recursos Humanos & Gente",
    },
    {
      email: "rh.unimetrocamp@enactus.org.br",
      username: "rh.enactus",
      name: "Liderança de RH",
      password: "enactus2026",
      role: "Gestão de RH",
    },
  ];

  for (const userData of users) {
    const hashed = await bcrypt.hash(userData.password, 12);
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        name: userData.name,
        role: userData.role,
        password: hashed,
      },
      create: {
        email: userData.email,
        username: userData.username,
        name: userData.name,
        password: hashed,
        role: userData.role,
        active: true,
      },
    });
    console.log(`   ✓ Usuário: ${user.name} (${user.email})`);
  }

  // ============================================================
  // 2. MEMBROS E DOCUMENTOS INDIVIDUAIS
  // ============================================================
  console.log("\n📋 [2/6] Semeando Membros e Documentos...");
  try {
    await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('members', 'id'), coalesce(max(id), 1)) FROM members;`);
  } catch {}
  for (const m of INITIAL_MEMBERS) {
    const existing = await prisma.member.findUnique({ where: { id: m.id } });
    let targetId = m.id;
    if (!existing) {
      const created = await (prisma.member as any).create({
        data: {
          name: m.name,
          role: m.role,
          department: m.department,
          departmentName: m.departmentName,
          course: m.course,
          semester: m.semester,
          entryDate: m.entryDate,
          collegeEntryDate: (m as any).collegeEntryDate || null,
          birthDate: (m as any).birthDate || null,
          rg: (m as any).rg || null,
          cpf: (m as any).cpf || null,
          hobby: m.hobby || "",
          curiosity: m.curiosity || "",
          status: m.status || "Ativo",
          email: m.email || "",
          phone: m.phone || "",
          linkedin: m.linkedin || "",
          avatarClass: m.avatarClass || null,
          documents: {
            create: (m.documents || []).map((doc) => ({
              name: doc.name,
              type: doc.type,
              date: doc.date,
              size: doc.size,
            })),
          },
        },
      });
      targetId = created.id;
      console.log(`   ✓ Membro criado: ${m.name} (${m.role})`);
    } else {
      await (prisma.member as any).update({
        where: { id: m.id },
        data: {
          collegeEntryDate: (m as any).collegeEntryDate || undefined,
          birthDate: (m as any).birthDate || undefined,
          rg: (m as any).rg || undefined,
          cpf: (m as any).cpf || undefined,
        },
      });
      console.log(`   ↻ Membro atualizado: ${m.name}`);
    }

    try {
      await prisma.$executeRawUnsafe(
        `UPDATE "members" SET "raca" = $1, "genero" = $2, "orientacaoSexual" = $3, "deficiencia" = $4 WHERE "id" = $5`,
        (m as any).raca || "",
        (m as any).genero || "",
        (m as any).orientacaoSexual || "",
        (m as any).deficiencia || "",
        targetId
      );
    } catch {
      // Ignorar se a coluna ainda não existir no ambiente
    }
  }

  // ============================================================
  // 3. COMUNICADOS
  // ============================================================
  console.log("\n📢 [3/6] Semeando Comunicados e Mural de Avisos...");
  for (const c of INITIAL_COMUNICADOS) {
    const existing = await prisma.comunicado.findUnique({ where: { id: c.id } });
    if (!existing) {
      await prisma.comunicado.create({
        data: {
          id: c.id,
          title: c.title,
          category: c.category,
          categoryName: c.categoryName,
          date: c.date,
          priority: c.priority,
          author: c.author,
          authorAvatar: c.authorAvatar || "",
          summary: c.summary,
          content: c.content,
        },
      });
      console.log(`   ✓ Comunicado: "${c.title}"`);
    } else {
      console.log(`   ↷ Comunicado já existe: "${c.title}"`);
    }
  }

  // ============================================================
  // 4. EVENTOS E CRONOGRAMA
  // ============================================================
  console.log("\n📅 [4/6] Semeando Eventos e Calendário...");
  for (const ev of INITIAL_EVENTS) {
    const existing = await prisma.event.findUnique({ where: { id: ev.id } });
    if (!existing) {
      await prisma.event.create({
        data: {
          id: ev.id,
          title: ev.title,
          day: ev.day,
          month: ev.month,
          timeLocation: ev.timeLocation,
          tag: ev.tag,
          isUrgent: ev.isUrgent || false,
          description: ev.description || "",
        },
      });
      console.log(`   ✓ Evento: "${ev.title}" (${ev.day} ${ev.month})`);
    } else {
      console.log(`   ↷ Evento já existe: "${ev.title}"`);
    }
  }

  // ============================================================
  // 5. MODELOS E DOCUMENTOS OFICIAIS DO RH
  // ============================================================
  console.log("\n📁 [5/6] Semeando Documentos & Modelos Oficiais...");
  const initialDocs = [
    {
      id: 1,
      title: "Termo de Adesão ao Voluntariado",
      description: "Contrato padrão para formalização acadêmica e jurídica do membro voluntário.",
      meta: "Modelo PDF • 210 KB",
      icon: "fas fa-file-signature",
      fileType: "PDF",
    },
    {
      id: 2,
      title: "Modelo de PDI (Plano Individual)",
      description: "Template para estruturação de metas de carreira, soft skills e liderança.",
      meta: "DOCX Editável • 185 KB",
      icon: "fas fa-bullseye",
      fileType: "DOCX",
    },
    {
      id: 3,
      title: "Formulário de Justificativa de Ausência",
      description: "Protocolo para abono de faltas em reuniões gerais com até 48h de antecedência.",
      meta: "Formulário Online",
      icon: "fas fa-calendar-times",
      fileType: "Online",
    },
    {
      id: 4,
      title: "Manual de Cultura & Código de Ética",
      description: "Valores, conduta, governança e diretrizes da rede internacional Enactus.",
      meta: "PDF Oficial • 1.4 MB",
      icon: "fas fa-book",
      fileType: "PDF",
    },
    {
      id: 5,
      title: "Matriz de Competências & Avaliação 360°",
      description: "Instrumento de avaliação periódica das lideranças e voluntários dos projetos.",
      meta: "Planilha XLSX • 320 KB",
      icon: "fas fa-table",
      fileType: "XLSX",
    },
    {
      id: 6,
      title: "Guia de Atividades Complementares",
      description: "Regras para validação de até 80h semestrais junto à coordenação UniMetrocamp Wyden.",
      meta: "PDF Informativo • 450 KB",
      icon: "fas fa-graduation-cap",
      fileType: "PDF",
    },
  ];

  for (const d of initialDocs) {
    const existing = await prisma.repositoryDoc.findUnique({ where: { id: d.id } });
    if (!existing) {
      await prisma.repositoryDoc.create({ data: d });
      console.log(`   ✓ Modelo: "${d.title}"`);
    } else {
      console.log(`   ↷ Modelo já existe: "${d.title}"`);
    }
  }

  // ============================================================
  // 6. PROCESSO SELETIVO — ÁREAS COM VAGAS
  // ============================================================
  console.log("\n🏢 [6/6] Semeando Áreas com Vagas...");
  const initialAreas = [
    {
      id: 1,
      title: "Recursos Humanos",
      description: "Gestão de pessoas, pesquisa de clima, dinâmicas de recrutamento e desenvolvimento individual (PDI).",
      icon: "fas fa-users",
      order: 1,
    },
    {
      id: 2,
      title: "Projetos de Impacto",
      description: "Ideação e execução de modelos de negócios sociais alinhados aos ODS da ONU junto às comunidades.",
      icon: "fas fa-hands-helping",
      order: 2,
    },
    {
      id: 3,
      title: "Marketing & Comunicação",
      description: "Gestão de mídias sociais, identidade visual, cobertura de eventos e produção audiovisual.",
      icon: "fas fa-bullhorn",
      order: 3,
    },
    {
      id: 4,
      title: "Finanças & Captação",
      description: "Planejamento orçamentário, captação de patrocínios e editais de fomento e prestação de contas.",
      icon: "fas fa-coins",
      order: 4,
    },
  ];

  for (const a of initialAreas) {
    const existing = await prisma.processoArea.findUnique({ where: { id: a.id } });
    if (!existing) {
      await prisma.processoArea.create({ data: a });
      console.log(`   ✓ Área: ${a.title}`);
    } else {
      console.log(`   ↷ Área já existe: ${a.title}`);
    }
  }

  console.log("\n🎉 Seed completo finalizado com sucesso no PostgreSQL!");
  console.log("------------------------------------------------------------");
  console.log("🔑 Credenciais para Login no Sistema:");
  console.log("  → Email: camilly.meira@enactus.org.br | Senha: 270361Cc");
  console.log("  → Email: rh.unimetrocamp@enactus.org.br | Senha: enactus2026");
  console.log("------------------------------------------------------------\n");
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
