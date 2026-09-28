import {
  Member,
  Comunicado,
  EventItem,
  POPItem,
  RepositoryDocItem,
  ProcessoEtapaItem,
  ProcessoAreaItem,
} from "@/lib/types";

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 1,
    name: "Camilly Meira",
    role: "Diretora de Recursos Humanos & Gente",
    department: "rh",
    departmentName: "Recursos Humanos",
    course: "Psicologia / Administração",
    semester: "6º Semestre",
    entryDate: "Fev / 2024",
    collegeEntryDate: "1º Sem / 2023",
    birthDate: "27/03/2003",
    rg: "54.891.234-5",
    cpf: "432.891.128-90",
    raca: "Branca",
    genero: "Cisgênero",
    orientacaoSexual: "Heterossexual",
    deficiencia: "Não",
    hobby: "Livros sobre comportamento humano e café com amigos",
    curiosity: "Já organizou dinâmicas para mais de 150 voluntários universitários",
    status: "Ativo",
    email: "rh.unimetrocamp@enactus.org.br",
    phone: "(19) 98765-4321",
    linkedin: "https://linkedin.com",
    avatarClass: "bg-amber-500 text-white",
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
      courses: 3,
      notes: "Presença exemplar em todas as reuniões gerais e assembleias da diretoria."
    }
  }
];

export const INITIAL_COMUNICADOS: Comunicado[] = [
  {
    id: 1,
    title: "Curso de Capacitação: Gestão de Projetos e Inovação Social",
    category: "cursos",
    categoryName: "Cursos & Capacitações",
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
    categoryName: "Cursos & Capacitações",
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
    categoryName: "Urgentes & Convocatórias",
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
    categoryName: "Comunicados Gerais",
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
    categoryName: "Eventos & Workshops",
    date: "01/09/2026",
    priority: "Normal",
    author: "DHO Enactus",
    authorAvatar: "ODS",
    summary: "Capacitação interna especial com convidados da rede Enactus Brasil sobre como conectar projetos comunitários aos Objetivos de Desenvolvimento Sustentável.",
    content: "Caros integrantes,\n\nTemos o prazer de anunciar o Workshop: 'Empreendedorismo Universitário de Alto Impacto e os ODS da ONU'.\n\nContaremos com a presença de Alumni de destaque da rede Enactus Brasil e mentores do ecossistema de startups de Campinas.\n\nData: Quarta-feira, 24 de Setembro, às 19h30.\nLocal: Laboratório de Inovação / Sala Google UniMetrocamp.\nCarga horária: 4 horas com emissão de certificado."
  }
];

export const INITIAL_EVENTS: EventItem[] = [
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

export const INITIAL_POPS: POPItem[] = [
  {
    id: 1,
    code: "DOC-RH-01",
    title: "Recrutamento & Seleção de Novos Enactors",
    responsible: "Coordenação de Atração de Talentos & Gestão de Pessoas",
    objective: "Padronizar o processo seletivo semestral do Time Enactus UniMetrocamp, garantindo transparência, alinhamento com a cultura da rede e diversidade de cursos.",
    steps: [
      "Planejamento das vagas abertas junto às diretorias de projetos e áreas operacionais;",
      "Publicação do Edital do Processo Seletivo e abertura das inscrições online;",
      "Triagem dos minicurrículos e confirmação de matrícula ativa na UniMetrocamp;",
      "Aplicação da Dinâmica de Grupo prática para análise de trabalho em equipe e liderança;",
      "Entrevista Individual 1:1 por competências comportamentais e disponibilidade de tempo;",
      "Deliberação do comitê avaliador e envio dos comunicados de aprovação e feedbacks."
    ],
    documents: "Edital de R&S, Ficha de Inscrição, Matriz de Competências, Roteiro de Entrevista 1:1"
  },
  {
    id: 2,
    code: "DOC-RH-02",
    title: "Onboarding & Boas-Vindas de Novos Membros",
    responsible: "Diretoria de Recursos Humanos",
    objective: "Garantir a acolhida estruturada, transmissão da missão e valores Enactus e integração ágil aos projetos comunitários.",
    steps: [
      "Coleta da assinatura formal do Termo de Adesão ao Voluntariado (Lei 9.608/98);",
      "Criação e ativação da Pasta Digital Individual (Dossiê) do membro no sistema de RH;",
      "Inclusão nos canais de comunicação oficiais (WhatsApp, Google Drive institucional);",
      "Imersão de Boas-Vindas abordando a história da Enactus Brasil, ODS da ONU e governança;",
      "Designação de um mentor ou padrinho para acompanhamento durante as primeiras 4 semanas."
    ],
    documents: "Termo de Voluntariado, Manual de Cultura & Ética, Apresentação Institucional de Integração"
  },
  {
    id: 3,
    code: "DOC-RH-03",
    title: "Ciclo de Reuniões 1:1 e Gestão do PDI",
    responsible: "Núcleo de Desenvolvimento Humano e Organizacional (DHO)",
    objective: "Acompanhar a evolução pessoal e profissional do integrante, identificar pontos fortes, oportunidades de desenvolvimento e alinhar expectativas de entrega.",
    steps: [
      "Envio do calendário de agendamento prévio das sessões 1:1 (recorrência mensal/bimestral);",
      "Preenchimento do formulário preparatório de autoavaliação e reflexão do voluntário;",
      "Realização da reunião individual em ambiente seguro com escuta ativa e acolhimento;",
      "Elaboração ou revisão do PDI (Plano de Desenvolvimento Individual) com metas SMART;",
      "Registro dos pontos-chave, acordos de desenvolvimento e anexação na pasta individual do membro."
    ],
    documents: "Modelo Oficial de PDI, Guia de Perguntas 1:1, Matriz de Feedback Construtivo"
  },
  {
    id: 4,
    code: "DOC-RH-04",
    title: "Assiduidade e Validação de Horas Complementares",
    responsible: "Coordenação de Gente & Gestão",
    objective: "Estabelecer as regras de apuração de frequência e os critérios para homologação de até 80 horas complementares por semestre na UniMetrocamp Wyden.",
    steps: [
      "Registro da lista de presença em todas as reuniões gerais, formações e eventos oficiais;",
      "Auditoria das justificativas de ausência recebidas via formulário online em até 48 horas;",
      "Cálculo do percentual de presença acumulado (mínimo obrigatório de 75% de assiduidade);",
      "Conferência do Termo de Voluntariado assinado arquivado no dossiê digital do aluno;",
      "Emissão e assinatura do Certificado de Extensão Universitária pelo RH e Professor Conselheiro."
    ],
    documents: "Formulário de Justificativa, Planilha de Frequência, Modelo de Certificado de Atividade Extensão"
  },
  {
    id: 5,
    code: "DOC-RH-05",
    title: "Pesquisa Semestral de Clima Organizacional & eNPS",
    responsible: "Recursos Humanos & Diretoria Executiva",
    objective: "Mensurar o nível de satisfação, pertencimento, bem-estar e engajamento dos voluntários do time.",
    steps: [
      "Estruturação do questionário anônimo abordando liderança, comunicação e segurança psicológica;",
      "Disparo da pesquisa com prazo de 7 dias e acompanhamento da taxa de adesão (>80%);",
      "Análise quantitativa dos dados e cálculo do eNPS (Employee Net Promoter Score);",
      "Apresentação do relatório consolidado e diagnósticos em reunião executiva de lideranças;",
      "Construção conjunta e implementação do Plano de Ação de Melhorias de Clima."
    ],
    documents: "Questionário de Clima, Planilha de Tabulação eNPS, Apresentação de Resultados"
  },
  {
    id: 6,
    code: "DOC-RH-06",
    title: "Offboarding & Encerramento de Ciclo",
    responsible: "Diretoria de Recursos Humanos",
    objective: "Conduzir processos de desligamento com respeito, capturar aprendizados para o time e garantir a transição de atividades sem descontinuidade dos projetos.",
    steps: [
      "Agendamento da entrevista de desligamento para escuta dos motivos e sugestões de melhoria;",
      "Levantamento e homologação final das horas de voluntariado cumpridas até a data;",
      "Emissão da declaração oficial de voluntariado e encerramento no dossiê digital;",
      "Revogação dos acessos a e-mails e pastas confidenciais dos projetos;",
      "Convite para inserção no grupo Alumni de ex-integrantes Enactus UniMetrocamp."
    ],
    documents: "Roteiro de Entrevista de Desligamento, Declaração de Tempo de Voluntariado, Checklist de Offboarding"
  }
];

export const INITIAL_REPOSITORY_DOCS: RepositoryDocItem[] = [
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

export const INITIAL_PROCESSO_ETAPAS: ProcessoEtapaItem[] = [
  {
    id: 1,
    stepNumber: "01",
    title: "Inscrições Online",
    description: "Preenchimento da ficha cadastral e envio de minicurrículo até 30/09.",
    order: 1,
  },
  {
    id: 2,
    stepNumber: "02",
    title: "Entrevista Individual",
    description: "Bate papo com o RH (07 a 10/10).",
    order: 2,
  },
  {
    id: 3,
    stepNumber: "03",
    title: "Onboarding Trainee",
    description: "Imersão de capacitação e integração nos projetos do time (17/10).",
    order: 3,
  },
];

export const INITIAL_PROCESSO_AREAS: ProcessoAreaItem[] = [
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
