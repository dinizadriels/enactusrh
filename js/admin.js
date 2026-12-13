// ==========================================================================
// RH ENACTUS UNIMETROCAMP - PAINEL ADMINISTRATIVO DE GESTÃO DO RH
// Lógica de autenticação e gestão de integrantes, documentos, comunicados e eventos.
// ==========================================================================

// 1. DADOS INICIAIS / SEEDS DE APOIO CASO O LOCALSTORAGE ESTEJA VAZIO
const DEFAULT_EVENTS = [
  {
    id: 1,
    title: "Workshop: Liderança e ODS",
    day: "24",
    month: "Set",
    timeLocation: "19h30 • Sala Google / Lab Inovação",
    tag: "Capacitação Interna",
    isUrgent: false,
    description: "Workshop preparatório sobre como estruturar negócios de impacto orientados pelos 17 Objetivos de Desenvolvimento Sustentável da ONU."
  },
  {
    id: 2,
    title: "Encerramento das Inscrições Seletivo",
    day: "30",
    month: "Set",
    timeLocation: "23h59 • Portal Online do Time",
    tag: "Prazo Fatal",
    isUrgent: true,
    description: "Data limite para recebimento dos formulários de novos voluntários e trainees para o ciclo 2026.2."
  },
  {
    id: 3,
    title: "Dinâmicas de Grupo e Fit Cultural",
    day: "03",
    month: "Out",
    timeLocation: "14h00 • UniMetrocamp Campus Campinas",
    tag: "Recrutamento 2026.2",
    isUrgent: false,
    description: "Atividade vivencial presencial com os candidatos aprovados na triagem curricular."
  },
  {
    id: 4,
    title: "Fechamento das Entrevistas 1:1 de RH",
    day: "10",
    month: "Out",
    timeLocation: "Semanal • Equipe de Gente & Gestão",
    tag: "DHO & Alinhamento",
    isUrgent: false,
    description: "Conclusão das entrevistas individuais e consolidação das pontuações na matriz de seleção."
  },
  {
    id: 5,
    title: "Onboarding e Integração de Trainees",
    day: "17",
    month: "Out",
    timeLocation: "09h00 • Auditório Principal",
    tag: "Novos Membros",
    isUrgent: false,
    description: "Boas-vindas oficiais, assinatura de termos e introdução à metodologia Enactus."
  },
  {
    id: 6,
    title: "Fechamento das Horas Complementares",
    day: "15",
    month: "Nov",
    timeLocation: "Submissão acadêmica semestral",
    tag: "Certificação UniMetrocamp",
    isUrgent: false,
    description: "Auditoria final das pastas e envio das declarações de até 80h para a secretaria acadêmica da UniMetrocamp Wyden."
  }
];

const DEFAULT_COMUNICADOS = [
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

const DEFAULT_MEMBERS = [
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
  }
];

// 2. GERENCIADOR DE ARMAZENAMENTO ADMINISTRATIVO
const AdminStorage = {
  getMembers: () => {
    try {
      const data = localStorage.getItem("rh_enactus_members");
      if (!data) {
        localStorage.setItem("rh_enactus_members", JSON.stringify(DEFAULT_MEMBERS));
        return DEFAULT_MEMBERS;
      }
      return JSON.parse(data);
    } catch (e) {
      return DEFAULT_MEMBERS;
    }
  },
  saveMembers: (members) => {
    localStorage.setItem("rh_enactus_members", JSON.stringify(members));
  },
  getComunicados: () => {
    try {
      const data = localStorage.getItem("rh_enactus_comunicados");
      if (!data) {
        localStorage.setItem("rh_enactus_comunicados", JSON.stringify(DEFAULT_COMUNICADOS));
        return DEFAULT_COMUNICADOS;
      }
      return JSON.parse(data);
    } catch (e) {
      return DEFAULT_COMUNICADOS;
    }
  },
  saveComunicados: (coms) => {
    localStorage.setItem("rh_enactus_comunicados", JSON.stringify(coms));
  },
  getEvents: () => {
    try {
      const data = localStorage.getItem("rh_enactus_events");
      if (!data) {
        localStorage.setItem("rh_enactus_events", JSON.stringify(DEFAULT_EVENTS));
        return DEFAULT_EVENTS;
      }
      return JSON.parse(data);
    } catch (e) {
      return DEFAULT_EVENTS;
    }
  },
  saveEvents: (events) => {
    localStorage.setItem("rh_enactus_events", JSON.stringify(events));
  }
};

// 3. ESTADO GLOBAL DO PAINEL RH
let adminState = {
  currentTab: "integrantes",
  members: [],
  comunicados: [],
  events: [],
  selectedDossierMemberId: null,
  
  // Filtros
  memberSearch: "",
  memberDeptFilter: "todos",
  memberStatusFilter: "todos",
  
  comunicadoSearch: "",
  comunicadoCatFilter: "todos",
  
  eventSearch: ""
};

// 4. INICIALIZAÇÃO AO CARREGAR O DOCUMENTO
document.addEventListener("DOMContentLoaded", () => {
  // Garantir início no topo
  window.scrollTo(0, 0);

  // Verificação de Autenticação de RH
  checkAuthentication();

  // Carregar Dados do Storage
  loadAllData();

  // Inicializar Componentes de UI
  initUserBadge();
  initTabsNavigation();
  initMetrics();

  // Renderizar Telas Iniciais
  renderIntegrantesTab();
  renderDossierTab();
  renderComunicadosTab();
  renderEventsTab();

  // Listeners de Busca e Filtros
  initSearchAndFilterListeners();
});

// Verificação de autenticação de sessão
function checkAuthentication() {
  const isAuth = sessionStorage.getItem("rh_auth");
  if (!isAuth) {
    // Caso o usuário tente abrir diretamente sem passar pelo login
    const notice = document.createElement("div");
    notice.style.position = "fixed";
    notice.style.top = "0";
    notice.style.left = "0";
    notice.style.width = "100%";
    notice.style.height = "100%";
    notice.style.background = "rgba(48, 51, 60, 0.95)";
    notice.style.color = "#fff";
    notice.style.zIndex = "99999";
    notice.style.display = "flex";
    notice.style.flexDirection = "column";
    notice.style.alignItems = "center";
    notice.style.justifyContent = "center";
    notice.style.textAlign = "center";
    notice.style.padding = "20px";
    notice.innerHTML = `
      <div style="background:#fff; color:#30333c; padding:35px; border-radius:12px; max-width:480px; box-shadow:0 10px 30px rgba(0,0,0,0.3);">
        <i class="fas fa-shield-alt" style="font-size:3rem; color:#6f1476; margin-bottom:15px; display:block;"></i>
        <h2 style="font-family:'Montserrat',sans-serif; color:#6f1476; margin-bottom:10px;">Acesso Restrito ao RH</h2>
        <p style="font-size:0.9rem; color:#6c757d; margin-bottom:20px; line-height:1.5;">
          Você precisa estar autenticado como membro ou liderança da equipe de <strong>Recursos Humanos</strong> para acessar este ambiente administrativo.
        </p>
        <div style="display:flex; gap:10px; justify-content:center;">
          <a href="login.html" style="background:#6f1476; color:#fff; padding:10px 20px; border-radius:6px; font-weight:700; text-decoration:none; display:inline-flex; align-items:center; gap:8px;">
            <i class="fas fa-sign-in-alt"></i> Ir para a Página de Login
          </a>
          <button onclick="sessionStorage.setItem('rh_auth','true'); sessionStorage.setItem('rh_user_name','Camilly Meira'); sessionStorage.setItem('rh_user_role','Diretora de Recursos Humanos & Gente'); location.reload();" style="background:#f8f9fa; border:1px solid #ced4da; color:#495057; padding:10px 16px; border-radius:6px; font-weight:600; cursor:pointer;">
            Entrar como Camilly Meira (Demo)
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(notice);
  }
}

// Carregar todos os dados do LocalStorage
function loadAllData() {
  adminState.members = AdminStorage.getMembers();
  adminState.comunicados = AdminStorage.getComunicados();
  adminState.events = AdminStorage.getEvents();

  if (adminState.members.length > 0 && !adminState.selectedDossierMemberId) {
    adminState.selectedDossierMemberId = adminState.members[0].id;
  }
}

// Preencher Badge do Usuário Logado
function initUserBadge() {
  const userNameElem = document.getElementById("adminUserName");
  const userRoleElem = document.getElementById("adminUserRole");
  const userAvatarElem = document.getElementById("adminUserAvatar");

  const name = sessionStorage.getItem("rh_user_name") || "Camilly Meira";
  const role = sessionStorage.getItem("rh_user_role") || "Diretoria de Recursos Humanos";

  if (userNameElem) userNameElem.textContent = name;
  if (userRoleElem) userRoleElem.textContent = role;
  if (userAvatarElem) {
    const initials = name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
    userAvatarElem.textContent = initials || "RH";
  }

  // Logout button
  const logoutBtn = document.getElementById("btnLogoutAdmin");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("rh_auth");
      sessionStorage.removeItem("rh_user_name");
      sessionStorage.removeItem("rh_user_email");
      sessionStorage.removeItem("rh_user_role");
      showAdminToast("Sessão encerrada com sucesso.", "success");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 500);
    });
  }
}

// Atualizar Métricas Rápidas no Banner do Topo
function initMetrics() {
  const totalMembers = adminState.members.length;
  const activeMembers = adminState.members.filter(m => m.status === "Ativo" || m.status === "Trainee").length;
  const totalComs = adminState.comunicados.length;
  const totalEvents = adminState.events.length;

  const elMembers = document.getElementById("metricTotalMembers");
  const elComs = document.getElementById("metricTotalComs");
  const elEvents = document.getElementById("metricTotalEvents");

  if (elMembers) elMembers.textContent = activeMembers;
  if (elComs) elComs.textContent = totalComs;
  if (elEvents) elEvents.textContent = totalEvents;

  // Atualizar contadores das abas
  const pillMembers = document.getElementById("tabCountMembers");
  const pillDossiers = document.getElementById("tabCountDossiers");
  const pillComs = document.getElementById("tabCountComs");
  const pillEvents = document.getElementById("tabCountEvents");

  if (pillMembers) pillMembers.textContent = totalMembers;
  if (pillDossiers) pillDossiers.textContent = totalMembers;
  if (pillComs) pillComs.textContent = totalComs;
  if (pillEvents) pillEvents.textContent = totalEvents;
}

// Controle de Navegação das Abas
function initTabsNavigation() {
  const tabBtns = document.querySelectorAll(".admin-tab-btn");
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tabId = btn.getAttribute("data-tab");
      switchTab(tabId);
    });
  });
}

function switchTab(tabId) {
  adminState.currentTab = tabId;

  // Atualiza classes ativas nos botões
  document.querySelectorAll(".admin-tab-btn").forEach(btn => {
    if (btn.getAttribute("data-tab") === tabId) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Atualiza panes
  document.querySelectorAll(".admin-pane").forEach(pane => {
    if (pane.id === `pane-${tabId}`) {
      pane.classList.add("active");
    } else {
      pane.classList.remove("active");
    }
  });

  // Re-renderizar dados específicos da aba se necessário
  if (tabId === "pastas") {
    renderDossierTab();
  }
}

// ==========================================================================
// MÓDULO 1: GESTÃO DE INTEGRANTES (CRUD COMPLETO)
// ==========================================================================

function renderIntegrantesTab() {
  const tbody = document.getElementById("membersTableBody");
  if (!tbody) return;

  const search = adminState.memberSearch.toLowerCase().trim();
  const deptFilter = adminState.memberDeptFilter;
  const statusFilter = adminState.memberStatusFilter;

  const filtered = adminState.members.filter(m => {
    const matchesSearch = !search || 
      m.name.toLowerCase().includes(search) || 
      m.role.toLowerCase().includes(search) || 
      (m.course && m.course.toLowerCase().includes(search)) ||
      (m.email && m.email.toLowerCase().includes(search));

    const matchesDept = (deptFilter === "todos") || (m.department === deptFilter);
    const matchesStatus = (statusFilter === "todos") || (m.status === statusFilter);

    return matchesSearch && matchesDept && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 40px 20px; color: var(--color-muted);">
          <i class="fas fa-user-slash" style="font-size:2rem; margin-bottom:10px; display:block;"></i>
          <strong>Nenhum integrante localizado com os filtros selecionados.</strong>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(m => {
    const initials = m.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
    const statusClass = `badge-status-${(m.status || 'ativo').toLowerCase()}`;
    const docsCount = m.documents ? m.documents.length : 0;

    return `
      <tr>
        <td>
          <div class="admin-table-member">
            <div class="admin-table-avatar ${m.avatarClass || ''}">${initials}</div>
            <div>
              <span class="admin-member-name">${m.name}</span>
              <span class="admin-member-sub">${m.email || 'Sem e-mail cadastrado'}</span>
            </div>
          </div>
        </td>
        <td><strong>${m.role}</strong></td>
        <td><span class="badge badge-neutral">${m.departmentName || m.department}</span></td>
        <td><span class="${statusClass}">${m.status || 'Ativo'}</span></td>
        <td>
          <div style="font-size:0.8rem; color:var(--color-dark-subtle);">${m.course || 'Não informado'}</div>
          <div style="font-size:0.72rem; color:var(--color-muted);">${m.semester || ''}</div>
        </td>
        <td>
          <div style="font-size:0.72rem; color:var(--color-muted);">${docsCount} documento(s)</div>
        </td>
        <td>
          <div class="admin-table-actions">
            <button class="btn-action-sm btn-action-dossier" onclick="openMemberDossier(${m.id})" title="Ver documentos do integrante">
              <i class="fas fa-folder-open"></i> Documentos
            </button>
            <button class="btn-action-sm btn-action-edit" onclick="openMemberModal(${m.id})" title="Editar Integrante">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-action-sm btn-action-delete" onclick="confirmDeleteMember(${m.id})" title="Excluir Integrante">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// Modal de Membro (Novo / Editar)
function openMemberModal(memberId = null) {
  const modal = document.getElementById("memberModal");
  const modalTitle = document.getElementById("memberModalTitle");
  const form = document.getElementById("memberForm");
  if (!modal || !form) return;

  form.reset();

  if (memberId) {
    const member = adminState.members.find(m => m.id === memberId);
    if (!member) return;

    modalTitle.innerHTML = `<i class="fas fa-user-edit"></i> Editar Integrante: <strong>${member.name}</strong>`;
    document.getElementById("memberIdInput").value = member.id;
    document.getElementById("memberNameInput").value = member.name || "";
    document.getElementById("memberRoleInput").value = member.role || "";
    document.getElementById("memberDeptInput").value = member.department || "rh";
    document.getElementById("memberStatusInput").value = member.status || "Ativo";
    document.getElementById("memberCourseInput").value = member.course || "";
    document.getElementById("memberSemesterInput").value = member.semester || "";
    document.getElementById("memberEntryDateInput").value = member.entryDate || "";
    document.getElementById("memberEmailInput").value = member.email || "";
    document.getElementById("memberPhoneInput").value = member.phone || "";
    document.getElementById("memberLinkedinInput").value = member.linkedin || "";
    document.getElementById("memberHobbyInput").value = member.hobby || "";
    document.getElementById("memberCuriosityInput").value = member.curiosity || "";
    document.getElementById("memberAvatarStyleInput").value = member.avatarClass || "";
  } else {
    modalTitle.innerHTML = `<i class="fas fa-user-plus"></i> Cadastrar Novo Integrante`;
    document.getElementById("memberIdInput").value = "";
    document.getElementById("memberStatusInput").value = "Ativo";
    document.getElementById("memberDeptInput").value = "rh";
    document.getElementById("memberEntryDateInput").value = "Fev / 2026";
  }

  modal.classList.add("show");
}

function closeMemberModal() {
  const modal = document.getElementById("memberModal");
  if (modal) modal.classList.remove("show");
}

function saveMemberForm(e) {
  e.preventDefault();
  const idVal = document.getElementById("memberIdInput").value;
  const isEdit = Boolean(idVal);

  const deptMap = {
    "diretoria": "Diretoria Executiva",
    "financeiro": "Financeiro & Captação",
    "marketing": "Marketing & Comunicação",
    "orientadores": "Orientadores",
    "projetos": "Projetos de Impacto",
    "rh": "Recursos Humanos"
  };

  const selectedDept = document.getElementById("memberDeptInput").value;

  const memberData = {
    name: document.getElementById("memberNameInput").value.trim(),
    role: document.getElementById("memberRoleInput").value.trim(),
    department: selectedDept,
    departmentName: deptMap[selectedDept] || "Recursos Humanos",
    status: document.getElementById("memberStatusInput").value,
    course: document.getElementById("memberCourseInput").value.trim(),
    semester: document.getElementById("memberSemesterInput").value.trim(),
    entryDate: document.getElementById("memberEntryDateInput").value.trim(),
    email: document.getElementById("memberEmailInput").value.trim(),
    phone: document.getElementById("memberPhoneInput").value.trim(),
    linkedin: document.getElementById("memberLinkedinInput").value.trim(),
    hobby: document.getElementById("memberHobbyInput").value.trim(),
    curiosity: document.getElementById("memberCuriosityInput").value.trim(),
    avatarClass: document.getElementById("memberAvatarStyleInput").value
  };

  if (!memberData.name || !memberData.role) {
    showAdminToast("Preencha pelo menos Nome e Cargo do integrante.", "error");
    return;
  }

  if (isEdit) {
    const memberId = parseInt(idVal, 10);
    const index = adminState.members.findIndex(m => m.id === memberId);
    if (index !== -1) {
      // Preservar documentos
      const existing = adminState.members[index];
      adminState.members[index] = {
        ...existing,
        ...memberData
      };
      AdminStorage.saveMembers(adminState.members);
      showAdminToast(`Integrante "${memberData.name}" atualizado com sucesso!`, "success");
    }
  } else {
    const newId = Date.now();
    const newMember = {
      id: newId,
      ...memberData,
      documents: [
        {
          id: Date.now() + 1,
          name: `Termo_Adesao_Voluntariado_${memberData.name.split(' ')[0]}.pdf`,
          type: "Contrato / Termo",
          date: new Date().toLocaleDateString('pt-BR'),
          size: "240 KB"
        }
      ],
    };

    adminState.members.unshift(newMember);
    AdminStorage.saveMembers(adminState.members);
    showAdminToast(`Integrante "${memberData.name}" cadastrado com sucesso!`, "success");
  }

  closeMemberModal();
  renderIntegrantesTab();
  renderDossierTab();
  initMetrics();
}

function confirmDeleteMember(memberId) {
  const member = adminState.members.find(m => m.id === memberId);
  if (!member) return;

  if (confirm(`Tem certeza que deseja excluir o integrante "${member.name}" e todo o seu histórico de pasta digital? Esta ação não pode ser desfeita.`)) {
    adminState.members = adminState.members.filter(m => m.id !== memberId);
    AdminStorage.saveMembers(adminState.members);
    
    if (adminState.selectedDossierMemberId === memberId) {
      adminState.selectedDossierMemberId = adminState.members.length > 0 ? adminState.members[0].id : null;
    }

    showAdminToast(`Integrante "${member.name}" removido com sucesso.`, "success");
    renderIntegrantesTab();
    renderDossierTab();
    initMetrics();
  }
}

// ==========================================================================
// MÓDULO 2: PASTAS INDIVIDUAIS
// ==========================================================================

function openMemberDossier(memberId) {
  adminState.selectedDossierMemberId = memberId;
  switchTab("pastas");
  renderDossierTab();
}

function renderDossierTab() {
  const sidebarList = document.getElementById("dossierMembersList");
  const detailsContainer = document.getElementById("dossierDetailsContainer");
  if (!sidebarList || !detailsContainer) return;

  // Renderizar lista lateral de integrantes
  if (adminState.members.length === 0) {
    sidebarList.innerHTML = `<div style="padding:15px; color:var(--color-muted); font-size:0.85rem;">Nenhum membro cadastrado.</div>`;
    detailsContainer.innerHTML = `<div style="text-align:center; padding:50px; color:var(--color-muted);">Cadastre integrantes para visualizar suas pastas digitais.</div>`;
    return;
  }

  // Garantir membro selecionado válido
  if (!adminState.selectedDossierMemberId || !adminState.members.some(m => m.id === adminState.selectedDossierMemberId)) {
    adminState.selectedDossierMemberId = adminState.members[0].id;
  }

  const selectedMember = adminState.members.find(m => m.id === adminState.selectedDossierMemberId);

  sidebarList.innerHTML = adminState.members.map(m => {
    const isSelected = m.id === adminState.selectedDossierMemberId;
    const initials = m.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
    return `
      <div class="dossier-member-item ${isSelected ? 'active' : ''}" onclick="selectDossierMember(${m.id})">
        <div class="dossier-item-avatar ${m.avatarClass || ''}">${initials}</div>
        <div class="dossier-item-info">
          <div class="dossier-item-name">${m.name}</div>
          <div class="dossier-item-role">${m.role}</div>
        </div>
      </div>
    `;
  }).join("");

  // Renderizar detalhes da pasta do membro selecionado
  if (!selectedMember) return;

  const initials = selectedMember.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  const docs = selectedMember.documents || [];

  detailsContainer.innerHTML = `
    <div class="dossier-details-card">
      <!-- Identificação da pasta -->
      <div class="dossier-card-header">
        <div class="dossier-header-main">
          <div class="dossier-big-avatar ${selectedMember.avatarClass || ''}">${initials}</div>
          <div class="dossier-header-title">
            <h2>${selectedMember.name}</h2>
          </div>
        </div>
      </div>

      <!-- Documentos da pasta -->
      <div class="dossier-section-title">
        <span><i class="fas fa-folder"></i> Documentos & Termos Oficiais da Pasta</span>
        <button class="btn btn-primary btn-sm" onclick="openAddDocModal(${selectedMember.id})">
          <i class="fas fa-file-upload"></i> Anexar Documento
        </button>
      </div>

      ${docs.length === 0 ? `
        <div style="background:#fafbfc; border:1px dashed var(--color-border); border-radius:var(--radius-sm); padding:24px; text-align:center; color:var(--color-muted); margin-bottom:24px;">
          <i class="fas fa-file-excel" style="font-size:1.8rem; margin-bottom:8px; display:block;"></i>
          Nenhum documento anexado a esta pasta ainda.
        </div>
      ` : `
        <div class="dossier-docs-grid">
          ${docs.map(doc => `
            <div class="dossier-doc-card">
              <div>
                <div class="dossier-doc-top">
                  <i class="fas fa-file-pdf dossier-doc-icon"></i>
                  <div>
                    <div class="dossier-doc-name">${doc.name}</div>
                    <div class="dossier-doc-meta">${doc.type} • ${doc.date} • ${doc.size}</div>
                  </div>
                </div>
              </div>
              <div class="dossier-doc-actions">
                <a href="javascript:void(0)" onclick="showAdminToast('Visualizando documento oficial da pasta: ${doc.name}', 'info')" style="color:var(--enactus-purple); font-weight:600;">
                  <i class="fas fa-eye"></i> Visualizar
                </a>
                <button type="button" onclick="deleteDossierDoc(${selectedMember.id}, ${doc.id})" style="background:none; border:none; color:#dc3545; font-weight:600;">
                  <i class="fas fa-trash-alt"></i> Excluir
                </button>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>
  `;
}

function selectDossierMember(memberId) {
  adminState.selectedDossierMemberId = memberId;
  renderDossierTab();
}

// Adicionar documento à pasta
function openAddDocModal(memberId) {
  const modal = document.getElementById("addDocModal");
  if (!modal) return;
  document.getElementById("docMemberId").value = memberId;
  document.getElementById("docForm").reset();
  modal.classList.add("show");
}

function closeAddDocModal() {
  const modal = document.getElementById("addDocModal");
  if (modal) modal.classList.remove("show");
}

function saveDocForm(e) {
  e.preventDefault();
  const memberId = parseInt(document.getElementById("docMemberId").value, 10);
  const docName = document.getElementById("docNameInput").value.trim();
  const docType = document.getElementById("docTypeInput").value;
  const docSize = document.getElementById("docSizeInput").value.trim() || "250 KB";

  if (!docName) {
    showAdminToast("Informe o nome do documento.", "error");
    return;
  }

  const member = adminState.members.find(m => m.id === memberId);
  if (member) {
    if (!member.documents) member.documents = [];
    member.documents.unshift({
      id: Date.now(),
      name: docName.endsWith('.pdf') ? docName : `${docName}.pdf`,
      type: docType,
      date: new Date().toLocaleDateString('pt-BR'),
      size: docSize
    });
    AdminStorage.saveMembers(adminState.members);
    showAdminToast(`Documento anexado à pasta de ${member.name}!`, "success");
    closeAddDocModal();
    renderDossierTab();
    renderIntegrantesTab();
  }
}

function deleteDossierDoc(memberId, docId) {
  const member = adminState.members.find(m => m.id === memberId);
  if (!member) return;

  if (confirm("Deseja realmente remover este documento da pasta individual?")) {
    member.documents = member.documents.filter(d => d.id !== docId);
    AdminStorage.saveMembers(adminState.members);
    showAdminToast("Documento removido da pasta com sucesso.", "success");
    renderDossierTab();
    renderIntegrantesTab();
  }
}

// ==========================================================================
// MÓDULO 3: GESTÃO DE COMUNICADOS (CRUD COMPLETO)
// ==========================================================================

function renderComunicadosTab() {
  const tbody = document.getElementById("comunicadosTableBody");
  if (!tbody) return;

  const search = adminState.comunicadoSearch.toLowerCase().trim();
  const catFilter = adminState.comunicadoCatFilter;

  const filtered = adminState.comunicados.filter(c => {
    const matchesSearch = !search ||
      c.title.toLowerCase().includes(search) ||
      c.summary.toLowerCase().includes(search) ||
      c.author.toLowerCase().includes(search);

    const matchesCat = (catFilter === "todos") || (c.category === catFilter);

    return matchesSearch && matchesCat;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 40px 20px; color: var(--color-muted);">
          <i class="fas fa-bell-slash" style="font-size:2rem; margin-bottom:10px; display:block;"></i>
          <strong>Nenhum comunicado encontrado com os filtros selecionados.</strong>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(c => {
    const priorityColor = c.priority === "Alta" || c.priority === "Urgente" ? "var(--status-urgent)" : "var(--color-dark-subtle)";
    return `
      <tr>
        <td>
          <div style="font-weight:700; color:var(--color-dark); font-size:0.9rem;">${c.title}</div>
          <div style="font-size:0.78rem; color:var(--color-muted);">${c.summary.substring(0, 90)}...</div>
        </td>
        <td><span class="badge ${getCategoryBadgeClass(c.category)}">${c.categoryName || c.category}</span></td>
        <td><span style="font-weight:700; color:${priorityColor}; font-size:0.8rem;">${c.priority || 'Normal'}</span></td>
        <td><span style="font-size:0.82rem;"><i class="fas fa-user-edit"></i> ${c.author}</span></td>
        <td><span style="font-size:0.82rem; color:var(--color-muted);"><i class="far fa-calendar-alt"></i> ${c.date}</span></td>
        <td>
          <div class="admin-table-actions">
            <button class="btn-action-sm btn-action-edit" onclick="openComunicadoModal(${c.id})" title="Editar Comunicado">
              <i class="fas fa-edit"></i> Editar
            </button>
            <button class="btn-action-sm btn-action-delete" onclick="confirmDeleteComunicado(${c.id})" title="Excluir Comunicado">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function getCategoryBadgeClass(category) {
  switch (category) {
    case "cursos":
    case "curso":
    case "treinamento": return "badge-cursos";
    case "urgentes":
    case "urgente": return "badge-urgente";
    case "eventos":
    case "evento": return "badge-eventos";
    case "geral":
    default: return "badge-geral";
  }
}

function openComunicadoModal(comunicadoId = null) {
  const modal = document.getElementById("comunicadoModal");
  const modalTitle = document.getElementById("comunicadoModalTitle");
  const form = document.getElementById("comunicadoForm");
  if (!modal || !form) return;

  form.reset();

  if (comunicadoId) {
    const c = adminState.comunicados.find(item => item.id === comunicadoId);
    if (!c) return;

    modalTitle.innerHTML = `<i class="fas fa-edit"></i> Editar Comunicado`;
    document.getElementById("comunicadoIdInput").value = c.id;
    document.getElementById("comunicadoTitleInput").value = c.title || "";
    document.getElementById("comunicadoCategoryInput").value = c.category || "geral";
    document.getElementById("comunicadoPriorityInput").value = c.priority || "Normal";
    document.getElementById("comunicadoAuthorInput").value = c.author || "Diretoria de RH";
    document.getElementById("comunicadoDateInput").value = c.date || "";
    document.getElementById("comunicadoSummaryInput").value = c.summary || "";
    document.getElementById("comunicadoContentInput").value = c.content || "";
  } else {
    modalTitle.innerHTML = `<i class="fas fa-bullhorn"></i> Publicar Novo Comunicado`;
    document.getElementById("comunicadoIdInput").value = "";
    document.getElementById("comunicadoDateInput").value = new Date().toLocaleDateString('pt-BR');
    document.getElementById("comunicadoAuthorInput").value = "Diretoria de RH";
  }

  modal.classList.add("show");
}

function closeComunicadoModal() {
  const modal = document.getElementById("comunicadoModal");
  if (modal) modal.classList.remove("show");
}

function saveComunicadoForm(e) {
  e.preventDefault();
  const idVal = document.getElementById("comunicadoIdInput").value;
  const isEdit = Boolean(idVal);

  const catMap = {
    "cursos": "Cursos",
    "eventos": "Eventos",
    "geral": "Geral",
    "urgentes": "Urgentes"
  };

  const selectedCat = document.getElementById("comunicadoCategoryInput").value;

  const comData = {
    title: document.getElementById("comunicadoTitleInput").value.trim(),
    category: selectedCat,
    categoryName: catMap[selectedCat] || "Geral",
    priority: document.getElementById("comunicadoPriorityInput").value,
    author: document.getElementById("comunicadoAuthorInput").value.trim() || "Diretoria de RH",
    authorAvatar: "RH",
    date: document.getElementById("comunicadoDateInput").value.trim() || new Date().toLocaleDateString('pt-BR'),
    summary: document.getElementById("comunicadoSummaryInput").value.trim(),
    content: document.getElementById("comunicadoContentInput").value.trim()
  };

  if (!comData.title || !comData.summary || !comData.content) {
    showAdminToast("Preencha título, resumo e conteúdo do comunicado.", "error");
    return;
  }

  if (isEdit) {
    const id = parseInt(idVal, 10);
    const index = adminState.comunicados.findIndex(c => c.id === id);
    if (index !== -1) {
      adminState.comunicados[index] = { ...adminState.comunicados[index], ...comData };
      AdminStorage.saveComunicados(adminState.comunicados);
      showAdminToast("Comunicado atualizado com sucesso!", "success");
    }
  } else {
    const newCom = {
      id: Date.now(),
      ...comData
    };
    adminState.comunicados.unshift(newCom);
    AdminStorage.saveComunicados(adminState.comunicados);
    showAdminToast("Novo comunicado publicado com sucesso!", "success");
  }

  closeComunicadoModal();
  renderComunicadosTab();
  initMetrics();
}

function confirmDeleteComunicado(comId) {
  const c = adminState.comunicados.find(item => item.id === comId);
  if (!c) return;

  if (confirm(`Excluir o comunicado "${c.title}"?`)) {
    adminState.comunicados = adminState.comunicados.filter(item => item.id !== comId);
    AdminStorage.saveComunicados(adminState.comunicados);
    showAdminToast("Comunicado excluído.", "success");
    renderComunicadosTab();
    initMetrics();
  }
}

// ==========================================================================
// MÓDULO 4: GESTÃO DO CRONOGRAMA (PRAZOS E EVENTOS)
// ==========================================================================

function renderEventsTab() {
  const tbody = document.getElementById("eventsTableBody");
  if (!tbody) return;

  const search = adminState.eventSearch.toLowerCase().trim();

  const filtered = adminState.events.filter(e => {
    return !search ||
      e.title.toLowerCase().includes(search) ||
      e.tag.toLowerCase().includes(search) ||
      e.timeLocation.toLowerCase().includes(search);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 40px 20px; color: var(--color-muted);">
          <i class="far fa-calendar-times" style="font-size:2rem; margin-bottom:10px; display:block;"></i>
          <strong>Nenhum evento localizado no cronograma.</strong>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(ev => {
    return `
      <tr>
        <td style="width:70px;">
          <div style="background:var(--enactus-purple); color:#fff; border-radius:6px; text-align:center; padding:6px 8px; width:52px;">
            <div style="font-size:0.65rem; text-transform:uppercase; font-weight:700;">${ev.month}</div>
            <div style="font-size:1.15rem; font-weight:800; line-height:1;">${ev.day}</div>
          </div>
        </td>
        <td>
          <strong style="color:var(--color-dark); font-size:0.9rem;">${ev.title}</strong>
          <div style="font-size:0.78rem; color:var(--color-muted);">${ev.description || ''}</div>
        </td>
        <td><span style="font-size:0.84rem; color:var(--color-dark-subtle);"><i class="far fa-clock"></i> ${ev.timeLocation}</span></td>
        <td><span class="badge ${ev.isUrgent ? 'badge-urgente' : 'badge-cursos'}">${ev.tag}</span></td>
        <td>
          <span class="badge ${ev.isUrgent ? 'badge-danger' : 'badge-neutral'}">
            ${ev.isUrgent ? 'Sim (Urgente)' : 'Normal'}
          </span>
        </td>
        <td>
          <div class="admin-table-actions">
            <button class="btn-action-sm btn-action-edit" onclick="openEventModal(${ev.id})" title="Editar Evento">
              <i class="fas fa-edit"></i> Editar
            </button>
            <button class="btn-action-sm btn-action-delete" onclick="confirmDeleteEvent(${ev.id})" title="Excluir Evento">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function openEventModal(eventId = null) {
  const modal = document.getElementById("eventModal");
  const modalTitle = document.getElementById("eventModalTitle");
  const form = document.getElementById("eventForm");
  if (!modal || !form) return;

  form.reset();

  if (eventId) {
    const ev = adminState.events.find(item => item.id === eventId);
    if (!ev) return;

    modalTitle.innerHTML = `<i class="fas fa-calendar-check"></i> Editar Evento no Cronograma`;
    document.getElementById("eventIdInput").value = ev.id;
    document.getElementById("eventTitleInput").value = ev.title || "";
    document.getElementById("eventDayInput").value = ev.day || "";
    document.getElementById("eventMonthInput").value = ev.month || "Out";
    document.getElementById("eventTimeLocationInput").value = ev.timeLocation || "";
    document.getElementById("eventTagInput").value = ev.tag || "";
    document.getElementById("eventUrgentInput").checked = Boolean(ev.isUrgent);
    document.getElementById("eventDescInput").value = ev.description || "";
  } else {
    modalTitle.innerHTML = `<i class="fas fa-calendar-plus"></i> Adicionar Evento ao Cronograma`;
    document.getElementById("eventIdInput").value = "";
    document.getElementById("eventDayInput").value = "20";
    document.getElementById("eventMonthInput").value = "Out";
  }

  modal.classList.add("show");
}

function closeEventModal() {
  const modal = document.getElementById("eventModal");
  if (modal) modal.classList.remove("show");
}

function saveEventForm(e) {
  e.preventDefault();
  const idVal = document.getElementById("eventIdInput").value;
  const isEdit = Boolean(idVal);

  const eventData = {
    title: document.getElementById("eventTitleInput").value.trim(),
    day: document.getElementById("eventDayInput").value.trim(),
    month: document.getElementById("eventMonthInput").value.trim(),
    timeLocation: document.getElementById("eventTimeLocationInput").value.trim(),
    tag: document.getElementById("eventTagInput").value.trim() || "Geral",
    isUrgent: document.getElementById("eventUrgentInput").checked,
    description: document.getElementById("eventDescInput").value.trim()
  };

  if (!eventData.title || !eventData.day || !eventData.month || !eventData.timeLocation) {
    showAdminToast("Preencha título, dia, mês e horário/local do evento.", "error");
    return;
  }

  if (isEdit) {
    const id = parseInt(idVal, 10);
    const index = adminState.events.findIndex(e => e.id === id);
    if (index !== -1) {
      adminState.events[index] = { ...adminState.events[index], ...eventData };
      AdminStorage.saveEvents(adminState.events);
      showAdminToast("Evento do cronograma atualizado!", "success");
    }
  } else {
    const newEvent = {
      id: Date.now(),
      ...eventData
    };
    adminState.events.push(newEvent);
    AdminStorage.saveEvents(adminState.events);
    showAdminToast("Novo evento adicionado ao cronograma!", "success");
  }

  closeEventModal();
  renderEventsTab();
  initMetrics();
}

function confirmDeleteEvent(eventId) {
  const ev = adminState.events.find(item => item.id === eventId);
  if (!ev) return;

  if (confirm(`Excluir o evento "${ev.title}" do cronograma?`)) {
    adminState.events = adminState.events.filter(item => item.id !== eventId);
    AdminStorage.saveEvents(adminState.events);
    showAdminToast("Evento removido do cronograma.", "success");
    renderEventsTab();
    initMetrics();
  }
}

// ==========================================================================
// FILTROS, LISTENERS DE BUSCA E TOAST NOTIFICATIONS
// ==========================================================================

function initSearchAndFilterListeners() {
  // Integrantes
  const memberSearch = document.getElementById("adminMemberSearch");
  const memberDept = document.getElementById("adminMemberDeptFilter");
  const memberStatus = document.getElementById("adminMemberStatusFilter");

  if (memberSearch) {
    memberSearch.addEventListener("input", (e) => {
      adminState.memberSearch = e.target.value;
      renderIntegrantesTab();
    });
  }
  if (memberDept) {
    memberDept.addEventListener("change", (e) => {
      adminState.memberDeptFilter = e.target.value;
      renderIntegrantesTab();
    });
  }
  if (memberStatus) {
    memberStatus.addEventListener("change", (e) => {
      adminState.memberStatusFilter = e.target.value;
      renderIntegrantesTab();
    });
  }

  // Comunicados
  const comSearch = document.getElementById("adminComSearch");
  const comCat = document.getElementById("adminComCatFilter");
  if (comSearch) {
    comSearch.addEventListener("input", (e) => {
      adminState.comunicadoSearch = e.target.value;
      renderComunicadosTab();
    });
  }
  if (comCat) {
    comCat.addEventListener("change", (e) => {
      adminState.comunicadoCatFilter = e.target.value;
      renderComunicadosTab();
    });
  }

  // Eventos
  const evSearch = document.getElementById("adminEventSearch");
  if (evSearch) {
    evSearch.addEventListener("input", (e) => {
      adminState.eventSearch = e.target.value;
      renderEventsTab();
    });
  }

  // Formulários Submit Listeners
  const memberForm = document.getElementById("memberForm");
  if (memberForm) memberForm.addEventListener("submit", saveMemberForm);

  const comForm = document.getElementById("comunicadoForm");
  if (comForm) comForm.addEventListener("submit", saveComunicadoForm);

  const eventForm = document.getElementById("eventForm");
  if (eventForm) eventForm.addEventListener("submit", saveEventForm);

  const docForm = document.getElementById("docForm");
  if (docForm) docForm.addEventListener("submit", saveDocForm);
}

// Toast de Notificação Administrativa
function showAdminToast(message, type = "success") {
  let toast = document.getElementById("adminToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "adminToast";
    document.body.appendChild(toast);
  }

  const icon = type === "success" ? "fa-check-circle" : (type === "info" ? "fa-info-circle" : "fa-exclamation-triangle");
  toast.className = `admin-toast ${type}`;
  toast.innerHTML = `<i class="fas ${icon}" style="font-size:1.2rem;"></i> <span>${message}</span>`;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}
