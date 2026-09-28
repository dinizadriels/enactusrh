// ==========================================================================
// RH ENACTUS UNIMETROCAMP - JAVASCRIPT PRINCIPAL
// Gerenciamento de Comunicados e Pastas Digitais dos Integrantes
// ==========================================================================

const SEED_COMUNICADOS = [
  {
    id: 1,
    title: "Curso de Capacitação: Gestão de Projetos e Inovação Social",
    category: "cursos",
    categoryName: "Cursos",
    date: "18/09/2026",
    priority: "Alta",
    author: "Diretoria de RH",
    authorAvatar: "RH",
    summary: "Inscrições abertas para o curso interno de capacitação em gestão de projetos, metodologias ágeis e mensuração de impacto comunitário para integrantes Enactus.",
    content: "Caros membros e trainees Enactus UniMetrocamp,\n\nO setor de Recursos Humanos tem o prazer de abrir inscrições para a trilha 'Gestão de Projetos e Inovação Social 2026'.\n\nNeste curso prático, exploraremos ferramentas como Design Thinking, Teoria da Mudança e os 17 Objetivos de Desenvolvimento Sustentável (ODS da ONU).\n\nCronograma do Curso:\n1. Módulo 1: Diagnóstico e Escuta Ativa Comunitária;\n2. Módulo 2: Modelagem de Negócios de Impacto Social (Canvas Social);\n3. Módulo 3: Métricas e Indicadores de Sustentabilidade;\n4. Módulo 4: Apresentação e Pitch de Projetos.\n\nCarga horária total: 20 horas com certificação válida para horas complementares."
  },
  {
    id: 2,
    title: "Curso Prático: Liderança, Comunicação Assertiva e PDI",
    category: "cursos",
    categoryName: "Cursos",
    date: "15/09/2026",
    priority: "Normal",
    author: "Gestão de Pessoas",
    authorAvatar: "GP",
    summary: "Treinamento intensivo voltado ao desenvolvimento de liderança servidora, inteligência emocional e construção do Plano de Desenvolvimento Individual.",
    content: "Olá, Time Enactus!\n\nConforme nosso planejamento semestral de Desenvolvimento Humano e Organizacional (DHO), iniciamos as inscrições para o curso 'Liderança e Comunicação Assertiva'.\n\nObjetivos da formação:\n• Alinhar expectativas individuais e postura de liderança nos projetos;\n• Mapear pontos fortes, talentos e oportunidades de desenvolvimento de competências;\n• Atualizar o PDI (Plano de Desenvolvimento Individual) na pasta digital de cada membro;\n• Técnicas de escuta ativa e feedbacks construtivos 1:1."
  },
  {
    id: 3,
    title: "Convocação Urgente: Reunião Geral de Alinhamento e Metas",
    category: "urgentes",
    categoryName: "Urgentes",
    date: "12/09/2026",
    priority: "Urgente",
    author: "Presidência & RH",
    authorAvatar: "EX",
    summary: "Convocação geral presencial obrigatória para todos os voluntários e trainees. Apresentação das métricas de impacto e alinhamento dos relatórios oficiais da rede.",
    content: "ATENÇÃO INTEGRANTES DO TIME:\n\nNo próximo sábado, às 10h00, realizaremos nossa Reunião Geral de Alinhamento Estratégico no Auditório da UniMetrocamp Wyden (com transmissão simultânea para casos previamente justificados).\n\nPauta do Encontro:\n1. Apresentação do status operacional e métricas dos projetos sociais;\n2. Formação da comitiva do Time UniMetrocamp para o Evento Nacional Enactus Brasil;\n3. Homologação das horas e termos de voluntariado de cada pasta;\n4. Reconhecimento do 'Membro Destaque' do mês.\n\nA presença é fundamental para o cômputo da assiduidade e validação semestral de horas complementares."
  },
  {
    id: 4,
    title: "Prazo Final: Envio de Relatórios para Horas Complementares",
    category: "geral",
    categoryName: "Geral",
    date: "08/09/2026",
    priority: "Média",
    author: "Coordenação de RH",
    authorAvatar: "RH",
    summary: "Membros que necessitam da declaração semestral de voluntariado e cômputo de até 80h complementares na UniMetrocamp devem validar a conformidade de suas pastas.",
    content: "Prezados voluntários,\n\nO setor de Recursos Humanos iniciou o fechamento da carga horária das atividades de extensão desenvolvidas no time Enactus UniMetrocamp.\n\nRequisitos obrigatórios para emissão do certificado institucional:\n• Presença mínima de 75% nas reuniões e atividades oficiais;\n• Termo de Adesão ao Voluntariado assinado e anexado na pasta digital do integrante;\n• Relatório sucinto de entregas validado pelo líder direto de área.\n\nOs certificados assinados serão anexados diretamente na pasta digital de cada membro até o final do mês corrente."
  },
  {
    id: 5,
    title: "Workshop Interno: Liderança Empreendedora e ODS da ONU",
    category: "eventos",
    categoryName: "Eventos",
    date: "01/09/2026",
    priority: "Normal",
    author: "DHO Enactus",
    authorAvatar: "ODS",
    summary: "Capacitação interna especial com convidados da rede Enactus Brasil sobre como conectar projetos comunitários aos Objetivos de Desenvolvimento Sustentável.",
    content: "Caros integrantes,\n\nTemos o prazer de anunciar o Workshop: 'Empreendedorismo Universitário de Alto Impacto e os ODS da ONU'.\n\nContaremos com a presença de Alumni de destaque da rede Enactus Brasil e mentores do ecossistema de startups de Campinas.\n\nData: Quarta-feira, 24 de Setembro, às 19h30.\nLocal: Laboratório de Inovação / Sala Google UniMetrocamp.\nCarga horária: 4 horas com emissão de certificado."
  }
];

const SEED_MEMBERS = [
  {
    id: 10,
    name: "Prof. Dr. Marcos Andrade",
    role: "Professor Conselheiro & Orientador",
    department: "orientadores",
    departmentName: "Orientadores",
    course: "Administração & Gestão Empresarial",
    semester: "Docente / Conselheiro",
    entryDate: "Fev / 2023",
    hobby: "Ciclismo e xadrez",
    curiosity: "Já orientou mais de 30 projetos premiados de extensão universitária",
    status: "Ativo",
    email: "marcos.andrade@unimetrocamp.edu.br",
    phone: "(19) 98123-9988",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-4",
    documents: [
      { id: 901, name: "Termo_Aconselhamento_Docente_2026.pdf", type: "Contrato / Termo", date: "10/02/2026", size: "290 KB" },
      { id: 902, name: "Ata_Homologacao_Enactus_Brasil.pdf", type: "Ofício", date: "15/03/2026", size: "340 KB" }
    ],
    feedbacks: [
      { date: "10/08/2026", author: "Liderança Estudantil", text: "Orientação pedagógica exemplar, articulação com a coordenação acadêmica UniMetrocamp e mentoria estratégica dos projetos de extensão." }
    ],
    attendance: {
      percentage: "100%",
      present: 12,
      total: 12,
      notes: "Acompanhamento acadêmico e mentoria contínua da equipe."
    }
  },
  {
    id: 1,
    name: "Camilly Meira",
    role: "Diretora de Recursos Humanos & Gente",
    department: "rh",
    departmentName: "Recursos Humanos",
    course: "Psicologia / Administração",
    semester: "6º Semestre",
    entryDate: "Fev / 2024",
    hobby: "Livros sobre comportamento humano e café com amigos",
    curiosity: "Já organizou dinâmicas para mais de 150 voluntários universitários",
    status: "Ativo",
    email: "rh.unimetrocamp@enactus.org.br",
    phone: "(19) 98765-4321",
    linkedin: "https://linkedin.com",
    avatarClass: "",
    documents: [
      { id: 101, name: "Termo_Adesao_Voluntariado_Camilly.pdf", type: "Contrato / Termo", date: "15/02/2024", size: "245 KB" },
      { id: 102, name: "PDI_2026_Plano_Desenvolvimento.pdf", type: "PDI", date: "10/08/2026", size: "380 KB" },
      { id: 103, name: "Certificado_Lideranca_Enactus_2025.pdf", type: "Certificado", date: "18/12/2025", size: "512 KB" },
      { id: 104, name: "Avaliacao_Desempenho_Ciclo1_2026.pdf", type: "Avaliação 1:1", date: "05/07/2026", size: "190 KB" }
    ],
    feedbacks: [
      { date: "14/08/2026", author: "Presidência", text: "Excelente condução dos processos seletivos e acolhimento dos novos voluntários. Alta capacidade empática, liderança servidora e organização impecável das pastas do time." },
      { date: "10/03/2026", author: "Comitê Executivo", text: "Foco contínuo no bem-estar dos membros e engajamento dos voluntários nos projetos de extensão comunitária da UniMetrocamp." }
    ],
    attendance: {
      percentage: "96%",
      present: 24,
      total: 25,
      notes: "Presença exemplar em todas as reuniões gerais e assembleias da diretoria."
    }
  },
  {
    id: 2,
    name: "Lucas Almeida",
    role: "Presidente do Time Enactus UniMetrocamp",
    department: "diretoria",
    departmentName: "Diretoria Executiva",
    course: "Engenharia de Produção",
    semester: "7º Semestre",
    entryDate: "Ago / 2023",
    hobby: "Tocar violão e corridas matinais",
    curiosity: "Aprendeu a programar sozinho para automatizar planilhas do time",
    status: "Ativo",
    email: "lucas.almeida@enactus.org.br",
    phone: "(19) 99123-4567",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-4",
    documents: [
      { id: 201, name: "Termo_de_Adesao_Lucas_Almeida.pdf", type: "Contrato / Termo", date: "01/08/2023", size: "230 KB" },
      { id: 202, name: "Ata_Eleicao_Presidencia_2026.pdf", type: "Ata Oficial", date: "10/01/2026", size: "420 KB" },
      { id: 203, name: "Relatorio_Anual_Enactus_Brasil.pdf", type: "Relatório de Gestão", date: "15/07/2026", size: "1.2 MB" },
      { id: 204, name: "PDI_Executivo_2026.pdf", type: "PDI", date: "20/02/2026", size: "310 KB" }
    ],
    feedbacks: [
      { date: "20/07/2026", author: "Prof. Conselheiro UniMetrocamp", text: "Visão estratégica sólida e alinhamento exemplar com a rede internacional Enactus. Liderança inspiradora e articulação institucional exemplar." }
    ],
    attendance: {
      percentage: "100%",
      present: 25,
      total: 25,
      notes: "100% de frequência em todas as reuniões executivas e gerais."
    }
  },
  {
    id: 3,
    name: "Beatriz Silva",
    role: "Gerente de Projetos de Impacto Social",
    department: "projetos",
    departmentName: "Projetos de Impacto",
    course: "Engenharia Ambiental",
    semester: "5º Semestre",
    entryDate: "Ago / 2024",
    hobby: "Jardinagem urbana e trilhas ecológicas",
    curiosity: "Reaproveitou 2 toneladas de resíduos orgânicos em seu primeiro projeto",
    status: "Ativo",
    email: "beatriz.projetos@enactus.org.br",
    phone: "(19) 98888-1122",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-2",
    documents: [
      { id: 301, name: "Termo_Voluntariado_Beatriz_Silva.pdf", type: "Contrato / Termo", date: "10/08/2024", size: "220 KB" },
      { id: 302, name: "Canvas_Social_Projeto_EcoRenda.pdf", type: "Projeto", date: "04/05/2026", size: "890 KB" },
      { id: 303, name: "Avaliacao_1a1_DHO_Beatriz.pdf", type: "Avaliação 1:1", date: "18/06/2026", size: "180 KB" }
    ],
    feedbacks: [
      { date: "19/06/2026", author: "Diretoria de RH", text: "Excelente trabalho em campo junto às comunidades atendidas. Demonstra grande habilidade analítica na mensuração dos indicadores sociais." }
    ],
    attendance: {
      percentage: "92%",
      present: 23,
      total: 25,
      notes: "Excelente frequência, com pontualidade e engajamento constante."
    }
  },
  {
    id: 4,
    name: "Gabriel Santos",
    role: "Coordenador de Marketing & Comunicação",
    department: "marketing",
    departmentName: "Marketing & Comunicação",
    course: "Publicidade e Propaganda",
    semester: "4º Semestre",
    entryDate: "Fev / 2025",
    hobby: "Fotografia analógica e edição de vídeo",
    curiosity: "Criou uma campanha visual para o processo seletivo que bateu 50 mil views",
    status: "Ativo",
    email: "gabriel.mkt@enactus.org.br",
    phone: "(19) 97777-3344",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-3",
    documents: [
      { id: 401, name: "Termo_Voluntariado_Gabriel_Santos.pdf", type: "Contrato / Termo", date: "22/02/2025", size: "235 KB" },
      { id: 402, name: "Manual_Identidade_Visual_UniMetrocamp.pdf", type: "Manual", date: "12/04/2025", size: "2.4 MB" },
      { id: 403, name: "PDI_Marketing_Criativo.pdf", type: "PDI", date: "15/03/2026", size: "290 KB" }
    ],
    feedbacks: [
      { date: "05/08/2026", author: "Diretoria de RH", text: "Criatividade marcante e rigoroso alinhamento com a identidade visual da Enactus Brasil. Excelente produção de conteúdo para atração de talentos." }
    ],
    attendance: {
      percentage: "88%",
      present: 22,
      total: 25,
      notes: "Presença constante e grande dedicação às campanhas de divulgação."
    }
  },
  {
    id: 5,
    name: "Mariana Costa",
    role: "Analista de DHO e Recrutamento",
    department: "rh",
    departmentName: "Recursos Humanos",
    course: "Psicologia",
    semester: "4º Semestre",
    entryDate: "Fev / 2025",
    hobby: "Podcasts de neurociência e aquarela",
    curiosity: "Lembra de cabeça o nome e curso de quase todos os inscritos no seletivo",
    status: "Ativo",
    email: "mariana.rh@enactus.org.br",
    phone: "(19) 99654-7890",
    linkedin: "https://linkedin.com",
    avatarClass: "",
    documents: [
      { id: 501, name: "Termo_Voluntariado_Mariana_Costa.pdf", type: "Contrato / Termo", date: "25/02/2025", size: "240 KB" },
      { id: 502, name: "Matriz_Competencias_Enactus.xlsx", type: "Ferramenta RH", date: "11/05/2026", size: "150 KB" },
      { id: 503, name: "PDI_Desenvolvimento_Mariana.pdf", type: "PDI", date: "12/03/2026", size: "270 KB" }
    ],
    feedbacks: [
      { date: "02/07/2026", author: "Camilly Meira (Dir. RH)", text: "Maturidade admirável na condução das dinâmicas e entrevistas com candidatos. Proativa, solícita e atenta aos detalhes de cada integrante." }
    ],
    attendance: {
      percentage: "96%",
      present: 24,
      total: 25,
      notes: "Compromisso diário com a área de Recursos Humanos."
    }
  },
  {
    id: 6,
    name: "Rodrigo Oliveira",
    role: "Diretor de Finanças & Captação",
    department: "financeiro",
    departmentName: "Financeiro",
    course: "Ciências Contábeis",
    semester: "6º Semestre",
    entryDate: "Fev / 2024",
    hobby: "Investimentos e quebra-cabeças complexos",
    curiosity: "Fechou a prestação de contas com 100% de conformidade auditada",
    status: "Ativo",
    email: "rodrigo.fin@enactus.org.br",
    phone: "(19) 98111-9900",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-4",
    documents: [
      { id: 601, name: "Termo_Adesao_Rodrigo_Oliveira.pdf", type: "Contrato / Termo", date: "15/02/2024", size: "238 KB" },
      { id: 602, name: "Prestacao_Contas_Semestral_2026.pdf", type: "Financeiro", date: "30/06/2026", size: "650 KB" },
      { id: 603, name: "PDI_Financas_Estrategicas.pdf", type: "PDI", date: "18/02/2026", size: "300 KB" }
    ],
    feedbacks: [
      { date: "12/07/2026", author: "Presidência", text: "Excelente rigor orçamentário e integridade contábil. Suporte indispensável na viabilização dos recursos para projetos." }
    ],
    attendance: {
      percentage: "92%",
      present: 23,
      total: 25,
      notes: "Participação regular e assídua."
    }
  },
  {
    id: 7,
    name: "Larissa Ferreira",
    role: "Analista Trainee de RH",
    department: "rh",
    departmentName: "Recursos Humanos",
    course: "Administração",
    semester: "2º Semestre",
    entryDate: "Fev / 2026",
    hobby: "Dança contemporânea e maratonar documentários",
    curiosity: "Foi aprovada em 1º lugar entre mais de 80 inscritos no processo seletivo",
    status: "Trainee",
    email: "larissa.trainee@enactus.org.br",
    phone: "(19) 99321-6543",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-2",
    documents: [
      { id: 701, name: "Termo_Trainee_Larissa_Ferreira.pdf", type: "Contrato / Termo", date: "05/03/2026", size: "225 KB" },
      { id: 702, name: "Plano_Onboarding_Trainee.pdf", type: "Integração", date: "10/03/2026", size: "180 KB" },
      { id: 703, name: "PDI_Inicial_Carreira.pdf", type: "PDI", date: "25/04/2026", size: "260 KB" }
    ],
    feedbacks: [
      { date: "15/06/2026", author: "Mariana Costa (RH)", text: "Adaptação exemplar à rotina da Enactus UniMetrocamp. Grande entusiasmo para colaborar e facilidade para absorver novos conhecimentos." }
    ],
    attendance: {
      percentage: "100%",
      present: 15,
      total: 15,
      notes: "100% de frequência no ciclo de formação para novos trainees."
    }
  },
  {
    id: 8,
    name: "Felipe Mendes",
    role: "Líder Técnico de Projeto Social",
    department: "projetos",
    departmentName: "Projetos de Impacto",
    course: "Análise e Desenv. de Sistemas",
    semester: "4º Semestre",
    entryDate: "Ago / 2025",
    hobby: "Desenvolver jogos indie e culinária italiana",
    curiosity: "Construiu o protótipo funcional do app comunitário em um fim de semana",
    status: "Ativo",
    email: "felipe.tech@enactus.org.br",
    phone: "(19) 98456-7891",
    linkedin: "https://linkedin.com",
    avatarClass: "accent-3",
    documents: [
      { id: 801, name: "Termo_Voluntario_Felipe_Mendes.pdf", type: "Contrato / Termo", date: "12/08/2025", size: "235 KB" },
      { id: 802, name: "Doc_Tecnica_App_Comunitario.pdf", type: "Projeto", date: "14/05/2026", size: "1.1 MB" },
      { id: 803, name: "PDI_Desenvolvimento_Tech.pdf", type: "PDI", date: "01/03/2026", size: "295 KB" }
    ],
    feedbacks: [
      { date: "22/06/2026", author: "Beatriz Silva (Ger. Projetos)", text: "Habilidade fantástica em converter necessidades sociais em tecnologia acessível. Ótimo trabalho em equipe com as demais áreas." }
    ],
    attendance: {
      percentage: "90%",
      present: 20,
      total: 22,
      notes: "Frequência consistente e compromisso com as entregas."
    }
  }
];

const Storage = {
  getComunicados: () => {
    const data = localStorage.getItem("rh_enactus_comunicados");
    if (!data) {
      localStorage.setItem("rh_enactus_comunicados", JSON.stringify(SEED_COMUNICADOS));
      return SEED_COMUNICADOS;
    }
    try {
      let coms = JSON.parse(data);
      let updated = false;
      coms = coms.map(c => {
        if (c.category === "treinamento" || c.category === "processo" || c.category === "curso") {
          c.category = "cursos";
          c.categoryName = "Cursos";
          updated = true;
        }
        if (c.category === "urgente") {
          c.category = "urgentes";
          c.categoryName = "Urgentes";
          updated = true;
        }
        if (c.category === "evento") {
          c.category = "eventos";
          c.categoryName = "Eventos";
          updated = true;
        }
        return c;
      });
      if (updated) {
        localStorage.setItem("rh_enactus_comunicados", JSON.stringify(coms));
      }
      return coms;
    } catch (e) {
      return SEED_COMUNICADOS;
    }
  },
  saveComunicados: (items) => {
    localStorage.setItem("rh_enactus_comunicados", JSON.stringify(items));
  },
  getMembers: () => {
    const data = localStorage.getItem("rh_enactus_members");
    if (!data) {
      localStorage.setItem("rh_enactus_members", JSON.stringify(SEED_MEMBERS));
      return SEED_MEMBERS;
    }
    try {
      let members = JSON.parse(data);
      let updated = false;
      members = members.map(m => {
        if (m.department === "financas") { m.department = "financeiro"; m.departmentName = "Financeiro"; updated = true; }
        if (m.department === "trainees") { m.department = "rh"; m.departmentName = "Recursos Humanos"; updated = true; }
        if (m.department === "diretoria") { m.departmentName = "Diretoria"; }
        if (m.department === "projetos") { m.departmentName = "Projetos"; }
        if (m.department === "marketing") { m.departmentName = "Marketing"; }
        const seedMatch = SEED_MEMBERS.find(s => s.id === m.id);
        if (!m.hobby && seedMatch) {
          m.hobby = seedMatch.hobby;
          updated = true;
        }
        if (!m.curiosity && seedMatch) {
          m.curiosity = seedMatch.curiosity;
          updated = true;
        }
        return m;
      });
      if (!members.some(m => m.department === "orientadores")) {
        members.unshift(SEED_MEMBERS[0]);
        updated = true;
      }
      if (updated) {
        localStorage.setItem("rh_enactus_members", JSON.stringify(members));
      }
      return members;
    } catch (e) {
      return SEED_MEMBERS;
    }
  },
  saveMembers: (items) => {
    localStorage.setItem("rh_enactus_members", JSON.stringify(items));
  },
  getEvents: () => {
    try {
      const data = localStorage.getItem("rh_enactus_events");
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },
  resetData: () => {
    localStorage.setItem("rh_enactus_comunicados", JSON.stringify(SEED_COMUNICADOS));
    localStorage.setItem("rh_enactus_members", JSON.stringify(SEED_MEMBERS));
  }
};

let state = {
  comunicados: [],
  members: [],
  events: [],
  comunicadoFilter: "todos",
  comunicadoSearch: "",
  memberFilter: "todos",
  memberSearch: "",
  selectedMemberId: null
};

// Garantir que a página sempre inicie no topo ao ser carregada ou recarregada
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

window.addEventListener("beforeunload", () => {
  window.scrollTo(0, 0);
});

window.addEventListener("load", () => {
  window.scrollTo(0, 0);
  if (window.location.hash) {
    history.replaceState(null, null, window.location.pathname + window.location.search);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  state.comunicados = Storage.getComunicados();
  state.members = Storage.getMembers();

  initNavigation();
  initComunicadosSection();
  initMembersSection();
  initEventsSection();
  initModals();
  updateGlobalStats();
});

function initEventsSection() {
  const container = document.getElementById("eventsTimeline");
  if (!container) return;
  const events = Storage.getEvents();
  if (events && events.length > 0) {
    container.innerHTML = events.map(ev => `
      <div class="event-card">
        <div class="event-date-badge">
          <span class="month">${ev.month}</span>
          <span class="day">${ev.day}</span>
        </div>
        <div class="event-info">
          <h4>${ev.title}</h4>
          <p><i class="far fa-clock"></i> ${ev.timeLocation}</p>
          <span class="event-tag" style="${ev.isUrgent ? 'color:var(--status-urgent); background-color:var(--status-urgent-bg);' : ''}">${ev.tag}</span>
        </div>
      </div>
    `).join("");
  }
}

function updateGlobalStats() {
  const activeMembersCount = state.members.filter(m => m.status === "Ativo" || m.status === "Trainee").length;
  const activeElem = document.getElementById("statActiveMembers");
  if (activeElem) activeElem.textContent = activeMembersCount + "+";

  const heroMembersElem = document.getElementById("heroTotalMembers");
  if (heroMembersElem) heroMembersElem.textContent = activeMembersCount;

  const totalFiles = state.members.reduce((acc, m) => acc + (m.documents ? m.documents.length : 0), 0);
  const heroDocsElem = document.getElementById("heroTotalDocs");
  if (heroDocsElem) heroDocsElem.textContent = totalFiles;
}

function showToast(message) {
  let toast = document.getElementById("toastNotice");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toastNotice";
    toast.className = "toast-notice";
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<i class="fas fa-check-circle" style="color:var(--enactus-yellow); font-size:1.1rem;"></i> <span>${message}</span>`;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}

function initNavigation() {
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
      });
    });
  }
}

function initComunicadosSection() {
  const searchInput = document.getElementById("comunicadosSearch");
  const filterBtns = document.querySelectorAll(".comunicado-filter-btn");

  renderComunicados();

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.comunicadoSearch = e.target.value.toLowerCase().trim();
      renderComunicados();
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.comunicadoFilter = btn.getAttribute("data-filter");
      renderComunicados();
    });
  });
}

function renderComunicados() {
  const container = document.getElementById("comunicadosGrid");
  if (!container) return;

  const filtered = state.comunicados.filter(item => {
    const matchesFilter = (state.comunicadoFilter === "todos") || 
      (item.category === state.comunicadoFilter) ||
      (state.comunicadoFilter === "urgentes" && item.category === "urgente") ||
      (state.comunicadoFilter === "eventos" && item.category === "evento") ||
      (state.comunicadoFilter === "cursos" && (item.category === "curso" || item.category === "treinamento" || item.category === "processo"));
    const matchesSearch = !state.comunicadoSearch || 
      item.title.toLowerCase().includes(state.comunicadoSearch) || 
      item.summary.toLowerCase().includes(state.comunicadoSearch) ||
      item.author.toLowerCase().includes(state.comunicadoSearch);
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 45px 20px; background: #fff; border-radius: var(--radius-md); border: 1px dashed var(--color-border);">
        <i class="fas fa-bell-slash" style="font-size: 2.2rem; color: var(--color-muted); margin-bottom: 12px; display: block;"></i>
        <h4 style="color: var(--color-dark); margin-bottom: 6px; font-size:1.15rem;">Nenhum comunicado encontrado</h4>
        <p style="color: var(--color-muted); font-size: 0.9rem;">Tente refinar sua busca por palavras-chave ou alterar o filtro de categoria.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const badgeClass = getCategoryBadgeClass(item.category);
    const isUrgent = item.category === "urgentes" || item.category === "urgente";

    return `
      <article class="comunicado-card ${isUrgent ? 'urgent' : ''}">
        <div>
          <div class="card-meta">
            <span class="badge ${badgeClass}">${item.categoryName}</span>
            <span class="card-date"><i class="far fa-calendar-alt"></i> ${item.date}</span>
          </div>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-summary">${item.summary}</p>
        </div>
        <div class="card-footer">
          <div class="card-author">
            <div class="card-author-avatar">${item.authorAvatar || 'RH'}</div>
            <span>${item.author}</span>
          </div>
          <button class="btn btn-outline btn-sm" onclick="openComunicadoModal(${item.id})">
            Ver Completo <i class="fas fa-arrow-right"></i>
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function getCategoryBadgeClass(cat) {
  switch (cat) {
    case "urgentes":
    case "urgente": return "badge-urgent";
    case "cursos":
    case "curso":
    case "treinamento":
    case "processo": return "badge-training";
    case "eventos":
    case "evento": return "badge-event";
    case "geral": return "badge-general";
    default: return "badge-general";
  }
}

window.openComunicadoModal = function(id) {
  const item = state.comunicados.find(c => c.id === id);
  if (!item) return;

  const titleElem = document.getElementById("viewComunicadoTitle");
  const metaElem = document.getElementById("viewComunicadoMeta");
  const bodyElem = document.getElementById("viewComunicadoBody");

  if (!titleElem || !bodyElem) return;

  titleElem.textContent = item.title;
  metaElem.innerHTML = `
    <span class="badge ${getCategoryBadgeClass(item.category)}">${item.categoryName}</span>
    <span style="font-size: 0.85rem; color: var(--color-muted);"><i class="far fa-calendar-alt"></i> Publicado em ${item.date}</span>
    <span style="font-size: 0.85rem; color: var(--color-muted);"><i class="far fa-user"></i> Autor: <strong>${item.author}</strong></span>
  `;

  const paragraphs = item.content.split("\n\n").map(p => `<p style="margin-bottom: 14px; line-height: 1.6;">${p.replace(/\n/g, "<br>")}</p>`).join("");
  bodyElem.innerHTML = `
    <div style="font-size: 0.95rem; color: var(--color-dark);">
      ${paragraphs}
    </div>
    <div style="margin-top: 25px; padding: 16px 20px; background-color: var(--color-light-bg); border-radius: var(--radius-sm); border: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
      <div style="display: flex; align-items: center; gap: 12px;">
        <i class="fas fa-paperclip" style="color: var(--enactus-purple); font-size: 1.3rem;"></i>
        <div>
          <strong style="font-size: 0.88rem; display: block;">Documento / Anexo Oficial do Comunicado</strong>
          <span style="font-size: 0.78rem; color: var(--color-muted);">Formato PDF • Arquivo Oficial RH Enactus UniMetrocamp</span>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="showToast('Download do documento do comunicado iniciado!')">
        <i class="fas fa-download"></i> Baixar Arquivo
      </button>
    </div>
  `;

  openModal("viewComunicadoModal");
};

function initMembersSection() {
  const searchInput = document.getElementById("membersSearch");
  const filterBtns = document.querySelectorAll(".member-filter-btn");

  renderMembers();

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.memberSearch = e.target.value.toLowerCase().trim();
      renderMembers();
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.memberFilter = btn.getAttribute("data-filter");
      renderMembers();
    });
  });
}

function renderMembers() {
  const container = document.getElementById("membersGrid");
  if (!container) return;

  const filtered = state.members.filter(m => {
    const matchesFilter = (state.memberFilter === "todos") || (m.department === state.memberFilter);
    const matchesSearch = !state.memberSearch || 
      m.name.toLowerCase().includes(state.memberSearch) || 
      m.role.toLowerCase().includes(state.memberSearch) ||
      m.course.toLowerCase().includes(state.memberSearch);
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 45px 20px; background: #fff; border-radius: var(--radius-md); border: 1px dashed var(--color-border);">
        <i class="fas fa-folder-open" style="font-size: 2.2rem; color: var(--color-muted); margin-bottom: 12px; display: block;"></i>
        <h4 style="color: var(--color-dark); margin-bottom: 6px; font-size:1.15rem;">Nenhuma pasta de integrante encontrada</h4>
        <p style="color: var(--color-muted); font-size: 0.9rem;">Verifique o nome pesquisado ou selecione outro departamento acima.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(member => {
    const initials = member.name.split(" ").map(n => n[0]).slice(0, 2).join("");

    return `
      <div class="folder-card info-board-card">
        <div class="folder-card-header">
          <div class="member-avatar ${member.avatarClass || ''} online">
            ${initials}
          </div>
          <div class="member-info">
            <h4>${member.name}</h4>
            <div class="member-role">${member.role}</div>
          </div>
        </div>

        <ul class="folder-details-list">
          <li>
            <span class="detail-icon"><i class="fas fa-graduation-cap fa-fw"></i></span>
            <span class="detail-content"><strong>Curso:</strong> ${member.course}</span>
          </li>
          <li>
            <span class="detail-icon"><i class="fas fa-building fa-fw"></i></span>
            <span class="detail-content"><strong>Área:</strong> ${member.departmentName}</span>
          </li>
          <li>
            <span class="detail-icon"><i class="fas fa-calendar-check fa-fw"></i></span>
            <span class="detail-content"><strong>Ingresso Enactus:</strong> ${member.entryDate}</span>
          </li>
          <li>
            <span class="detail-icon"><i class="fas fa-heart fa-fw"></i></span>
            <span class="detail-content"><strong>Hobby:</strong> ${member.hobby || 'Não informado'}</span>
          </li>
          <li>
            <span class="detail-icon"><i class="fas fa-lightbulb fa-fw"></i></span>
            <span class="detail-content"><strong>Curiosidade:</strong> ${member.curiosity || 'Não informada'}</span>
          </li>
        </ul>
      </div>
    `;
  }).join("");
}

window.openMemberFolderModal = function(memberId) {
  state.selectedMemberId = memberId;
  const member = state.members.find(m => m.id === memberId);
  if (!member) return;

  const nameElem = document.getElementById("modalMemberName");
  const roleElem = document.getElementById("modalMemberRole");
  if (nameElem) nameElem.textContent = member.name;
  if (roleElem) roleElem.textContent = member.role;

  const tabPerfil = document.getElementById("tabPerfilContent");
  if (tabPerfil) {
    tabPerfil.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div style="background: var(--color-light-bg); padding: 18px; border-radius: var(--radius-sm); border: 1px solid var(--color-border);">
          <h5 style="font-size: 0.95rem; color: var(--enactus-purple); margin-bottom: 12px; font-weight: 700;"><i class="fas fa-university"></i> Dados Acadêmicos</h5>
          <p style="font-size: 0.88rem; margin-bottom: 8px;"><strong>Instituição:</strong> Centro Universitário UniMetrocamp Wyden</p>
          <p style="font-size: 0.88rem; margin-bottom: 8px;"><strong>Curso:</strong> ${member.course}</p>
          <p style="font-size: 0.88rem; margin-bottom: 8px;"><strong>Semestre:</strong> ${member.semester}</p>
          <p style="font-size: 0.88rem;"><strong>Matrícula:</strong> Ativa no Semestre 2026</p>
        </div>
        <div style="background: var(--color-light-bg); padding: 18px; border-radius: var(--radius-sm); border: 1px solid var(--color-border);">
          <h5 style="font-size: 0.95rem; color: var(--enactus-purple); margin-bottom: 12px; font-weight: 700;"><i class="fas fa-id-badge"></i> Trajetória no Time</h5>
          <p style="font-size: 0.88rem; margin-bottom: 8px;"><strong>Cargo Atual:</strong> ${member.role}</p>
          <p style="font-size: 0.88rem; margin-bottom: 8px;"><strong>Área:</strong> ${member.departmentName}</p>
          <p style="font-size: 0.88rem; margin-bottom: 8px;"><strong>Ingresso Enactus:</strong> ${member.entryDate}</p>
          <p style="font-size: 0.88rem;"><strong>Status:</strong> <span class="badge badge-general">${member.status}</span></p>
        </div>
      </div>

      <div style="margin-top: 15px; background: var(--color-light-bg); padding: 18px; border-radius: var(--radius-sm); border: 1px solid var(--color-border);">
        <h5 style="font-size: 0.95rem; color: var(--enactus-purple); margin-bottom: 14px; font-weight: 700;"><i class="fas fa-star"></i> Pessoal & Curiosidades</h5>
        <div style="display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; font-size: 0.88rem; line-height: 1.45;">
          <span style="width: 20px; min-width: 20px; display: inline-flex; align-items: center; justify-content: center; color: var(--enactus-purple); margin-top: 1px;">
            <i class="fas fa-heart fa-fw"></i>
          </span>
          <div style="flex: 1;"><strong>Hobby:</strong> ${member.hobby || 'Não informado'}</div>
        </div>
        <div style="display: flex; align-items: flex-start; gap: 10px; font-size: 0.88rem; line-height: 1.45;">
          <span style="width: 20px; min-width: 20px; display: inline-flex; align-items: center; justify-content: center; color: var(--enactus-purple); margin-top: 1px;">
            <i class="fas fa-lightbulb fa-fw"></i>
          </span>
          <div style="flex: 1;"><strong>Uma Curiosidade:</strong> ${member.curiosity || 'Não informada'}</div>
        </div>
      </div>

      <div style="margin-top: 15px; background: var(--color-light-bg); padding: 18px; border-radius: var(--radius-sm); border: 1px solid var(--color-border);">
        <h5 style="font-size: 0.95rem; color: var(--enactus-purple); margin-bottom: 12px; font-weight: 700;"><i class="fas fa-address-book"></i> Contatos do Voluntário</h5>
        <div style="display: flex; gap: 24px; flex-wrap: wrap; font-size: 0.88rem;">
          <div><i class="far fa-envelope" style="color: var(--enactus-purple);"></i> <strong>E-mail:</strong> ${member.email}</div>
          <div><i class="fab fa-whatsapp" style="color: #10b981;"></i> <strong>WhatsApp:</strong> ${member.phone}</div>
          <div><i class="fab fa-linkedin" style="color: #0d6efd;"></i> <a href="${member.linkedin}" target="_blank">Perfil LinkedIn</a></div>
        </div>
      </div>
    `;
  }

  renderMemberDocuments(member);
  renderMemberFeedbacks(member);

  const tabPresenca = document.getElementById("tabPresencaContent");
  if (tabPresenca) {
    const att = member.attendance || { percentage: "95%", present: 20, total: 21, notes: "Participação regular nas reuniões gerais." };
    tabPresenca.innerHTML = `
      <div style="display: flex; align-items: center; gap: 24px; background: var(--color-light-bg); padding: 22px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); margin-bottom: 20px;">
        <div style="width: 85px; height: 85px; border-radius: 50%; border: 4px solid var(--enactus-purple); display: flex; align-items: center; justify-content: center; font-family: var(--font-heading); font-size: 1.5rem; font-weight: 800; color: var(--enactus-purple); flex-shrink: 0;">
          ${att.percentage}
        </div>
        <div>
          <h4 style="font-size: 1.1rem; margin-bottom: 4px; color: var(--color-dark);">Índice de Presença Semestral</h4>
          <p style="font-size: 0.88rem; color: var(--color-muted); margin-bottom: 6px;">Total de ${att.present} presenças registradas em ${att.total} reuniões gerais convocadas.</p>
          <p style="font-size: 0.85rem; color: var(--status-success); font-weight: 600;"><i class="fas fa-check-circle"></i> Membro regular e apto para certificação de horas complementares</p>
        </div>
      </div>
      <div style="background: #fff; border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 18px;">
        <h5 style="font-size: 0.95rem; font-weight: 700; color: var(--enactus-purple); margin-bottom: 8px;"><i class="fas fa-clipboard-check"></i> Parecer da Equipe de RH</h5>
        <p style="font-size: 0.9rem; color: var(--color-dark-subtle); line-height: 1.6;">${att.notes}</p>
      </div>
    `;
  }

  document.querySelectorAll(".modal-tab-btn").forEach((btn, idx) => {
    btn.classList.toggle("active", idx === 0);
  });
  document.querySelectorAll(".tab-pane").forEach((pane, idx) => {
    pane.classList.toggle("active", idx === 0);
  });

  openModal("memberFolderModal");
};

function renderMemberDocuments(member) {
  const tabDocs = document.getElementById("tabDocumentosContent");
  if (!tabDocs) return;

  if (!member.documents || member.documents.length === 0) {
    tabDocs.innerHTML = `
      <div style="text-align: center; padding: 30px; color: var(--color-muted);">
        <i class="far fa-folder-open" style="font-size: 2.2rem; margin-bottom: 10px; display:block;"></i>
        <p>Nenhum documento arquivado ainda nesta pasta digital.</p>
      </div>
      <div style="margin-top: 20px; text-align: right;">
        <button class="btn btn-primary btn-sm" onclick="openAddDocModal()">
          <i class="fas fa-plus"></i> Anexar Documento à Pasta
        </button>
      </div>
    `;
    return;
  }

  tabDocs.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <span style="font-size: 0.92rem; font-weight: 600; color: var(--color-dark);"><i class="fas fa-file-alt" style="color: var(--enactus-purple);"></i> Documentos da Pasta</span>
      <button class="btn btn-primary btn-sm" onclick="openAddDocModal()">
        <i class="fas fa-plus"></i> Anexar Documento
      </button>
    </div>
    <div>
      ${member.documents.map(doc => `
        <div class="folder-doc-item">
          <div class="folder-doc-meta">
            <i class="fas ${doc.name.endsWith('.xlsx') ? 'fa-file-excel' : 'fa-file-pdf'}"></i>
            <div>
              <div class="folder-doc-title">${doc.name}</div>
              <div class="folder-doc-date">${doc.type} • Anexado em ${doc.date} (${doc.size})</div>
            </div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-outline btn-sm" onclick="showToast('Visualizando arquivo: ${doc.name}')">
              <i class="fas fa-eye"></i> Abrir
            </button>
            <button class="btn btn-secondary btn-sm" onclick="showToast('Download do documento ${doc.name} iniciado!')">
              <i class="fas fa-download"></i>
            </button>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function renderMemberFeedbacks(member) {
  const tabFeedbacks = document.getElementById("tabFeedbacksContent");
  if (!tabFeedbacks) return;

  const feedbacks = member.feedbacks || [];
  tabFeedbacks.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <span style="font-size: 0.88rem; color: var(--color-muted);">Anotações de desenvolvimento e acompanhamento 1:1:</span>
      <button class="btn btn-primary btn-sm" onclick="openAddFeedbackModal()">
        <i class="fas fa-comment-medical"></i> Registrar Feedback 1:1
      </button>
    </div>
    <div>
      ${feedbacks.length === 0 ? '<p style="color: var(--color-muted); font-size: 0.9rem;">Nenhum feedback registrado até o momento.</p>' : 
        feedbacks.map(f => `
          <div class="feedback-entry">
            <div class="feedback-header">
              <span><strong>Avaliador:</strong> ${f.author}</span>
              <span><i class="far fa-calendar-alt"></i> ${f.date}</span>
            </div>
            <div class="feedback-body">${f.text}</div>
          </div>
        `).join("")
      }
    </div>
  `;
}

function initModals() {
  document.querySelectorAll(".modal-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");
      document.querySelectorAll(".modal-tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add("active");
    });
  });

  document.querySelectorAll(".modal-close, [data-modal-dismiss]").forEach(btn => {
    btn.addEventListener("click", () => {
      closeAllModals();
    });
  });

  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeAllModals();
    });
  });

  const formComunicado = document.getElementById("formNewComunicado");
  if (formComunicado) {
    formComunicado.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("commTitle").value.trim();
      const category = document.getElementById("commCategory").value;
      const author = document.getElementById("commAuthor").value.trim();
      const priority = document.getElementById("commPriority").value;
      const content = document.getElementById("commContent").value.trim();

      const catNames = {
        cursos: "Cursos",
        eventos: "Eventos",
        evento: "Eventos",
        geral: "Geral",
        urgentes: "Urgentes",
        urgente: "Urgentes"
      };

      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

      const newComm = {
        id: Date.now(),
        title,
        category,
        categoryName: catNames[category] || "Geral",
        date: dateStr,
        priority,
        author,
        authorAvatar: author.substring(0, 2).toUpperCase(),
        summary: content.length > 150 ? content.substring(0, 147) + "..." : content,
        content
      };

      state.comunicados.unshift(newComm);
      Storage.saveComunicados(state.comunicados);
      renderComunicados();
      closeAllModals();
      formComunicado.reset();
      showToast("Comunicado publicado no mural com sucesso!");
    });
  }

  const formMember = document.getElementById("formNewMember");
  if (formMember) {
    formMember.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("memName").value.trim();
      const role = document.getElementById("memRole").value.trim();
      const department = document.getElementById("memDept").value;
      const course = document.getElementById("memCourse").value.trim();
      const semester = document.getElementById("memSemester").value.trim();
      const email = document.getElementById("memEmail").value.trim();
      const phone = document.getElementById("memPhone").value.trim();
      const entryDateInput = document.getElementById("memEntryDate") ? document.getElementById("memEntryDate").value.trim() : "";
      const hobby = document.getElementById("memHobby") ? document.getElementById("memHobby").value.trim() : "";
      const curiosity = document.getElementById("memCuriosity") ? document.getElementById("memCuriosity").value.trim() : "";

      const deptNames = {
        diretoria: "Diretoria",
        financeiro: "Financeiro",
        marketing: "Marketing",
        orientadores: "Orientadores",
        projetos: "Projetos",
        rh: "Recursos Humanos"
      };

      const now = new Date();
      const defaultEntryDate = `${now.toLocaleString('pt-BR', { month: 'short' })} / ${now.getFullYear()}`;

      const newMember = {
        id: Date.now(),
        name,
        role,
        department,
        departmentName: deptNames[department] || "Geral",
        course,
        semester,
        entryDate: entryDateInput || defaultEntryDate,
        hobby: hobby || "Leitura e voluntariado",
        curiosity: curiosity || "Dedicado(a) ao empreendedorismo social",
        status: department === "trainees" ? "Trainee" : "Ativo",
        email: email || "contato@unimetrocamp.br",
        phone: phone || "(19) 99999-0000",
        linkedin: "https://linkedin.com",
        avatarClass: "accent-2",
        documents: [
          {
            id: Date.now() + 1,
            name: `Termo_de_Adesao_${name.replace(/\s+/g, '_')}.pdf`,
            type: "Contrato / Termo",
            date: `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`,
            size: "210 KB"
          }
        ],
        feedbacks: [
          {
            date: `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`,
            author: "RH Enactus UniMetrocamp",
            text: "Criação da pasta digital do integrante e integração inicial no time."
          }
        ],
        attendance: {
          percentage: "100%",
          present: 1,
          total: 1,
          notes: "Membro recém-integrado à equipe Enactus UniMetrocamp."
        }
      };

      state.members.unshift(newMember);
      Storage.saveMembers(state.members);
      renderMembers();
      updateGlobalStats();
      closeAllModals();
      formMember.reset();
      showToast(`Pasta digital de ${name} criada com sucesso!`);
    });
  }

  const formAddDoc = document.getElementById("formAddDocument");
  if (formAddDoc) {
    formAddDoc.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.selectedMemberId) return;

      const docName = document.getElementById("docFileName").value.trim();
      const docType = document.getElementById("docFileType").value;
      const member = state.members.find(m => m.id === state.selectedMemberId);
      if (!member) return;

      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

      if (!member.documents) member.documents = [];
      member.documents.unshift({
        id: Date.now(),
        name: docName.endsWith(".pdf") || docName.endsWith(".docx") || docName.endsWith(".xlsx") ? docName : `${docName}.pdf`,
        type: docType,
        date: dateStr,
        size: "340 KB"
      });

      Storage.saveMembers(state.members);
      renderMemberDocuments(member);
      renderMembers();
      updateGlobalStats();
      closeModal("addDocumentModal");
      formAddDoc.reset();
      showToast("Documento anexado à pasta com sucesso!");
    });
  }

  const formFeedback = document.getElementById("formAddFeedback");
  if (formFeedback) {
    formFeedback.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.selectedMemberId) return;

      const evaluator = document.getElementById("fbAuthor").value.trim();
      const text = document.getElementById("fbText").value.trim();
      const member = state.members.find(m => m.id === state.selectedMemberId);
      if (!member) return;

      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

      if (!member.feedbacks) member.feedbacks = [];
      member.feedbacks.unshift({
        date: dateStr,
        author: evaluator,
        text: text
      });

      Storage.saveMembers(state.members);
      renderMemberFeedbacks(member);
      closeModal("addFeedbackModal");
      formFeedback.reset();
      showToast("Feedback 1:1 registrado com sucesso!");
    });
  }
}

window.openModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("active");
  document.body.style.overflow = "hidden";
};

window.closeModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("active");
  if (!document.querySelector(".modal-overlay.active")) {
    document.body.style.overflow = "";
  }
};

window.closeAllModals = function() {
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active"));
  document.body.style.overflow = "";
};

window.openNewComunicadoModal = function() {
  openModal("newComunicadoModal");
};

window.openNewMemberModal = function() {
  openModal("newMemberModal");
};

window.openAddDocModal = function() {
  openModal("addDocumentModal");
};

window.openAddFeedbackModal = function() {
  openModal("addFeedbackModal");
};

window.resetAppDemoData = function() {
  if (confirm("Deseja restaurar os dados de demonstração iniciais do RH Enactus UniMetrocamp?")) {
    Storage.resetData();
    state.comunicados = Storage.getComunicados();
    state.members = Storage.getMembers();
    renderComunicados();
    renderMembers();
    updateGlobalStats();
    showToast("Dados de demonstração restaurados!");
  }
};
