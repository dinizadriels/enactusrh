"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { AccountsPanel } from "@/components/accounts-panel";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import { useRouter } from "next/navigation";
import { AppStorage } from "@/lib/storage";
import { logoutAction } from "@/app/actions/auth";
import {
  Member,
  Comunicado,
  EventItem,
  POPItem,
  DepartmentType,
  MemberStatus,
  ComunicadoCategory,
  ComunicadoPriority,
  DocumentItem,
  FeedbackItem,
  RepositoryDocItem,
  ProcessoEtapaItem,
  ProcessoAreaItem,
} from "@/lib/types";
import {
  getDatabaseDataAction,
  saveMemberAction,
  deleteMemberAction,
  saveMemberDocumentAction,
  deleteMemberDocumentAction,
  saveMemberFeedbackAction,
  deleteMemberFeedbackAction,
  saveMemberAttendanceAction,
  saveComunicadoAction,
  deleteComunicadoAction,
  saveEventAction,
  deleteEventAction,
  savePopAction,
  deletePopAction,
  saveRepositoryDocAction,
  deleteRepositoryDocAction,
  saveProcessoEtapaAction,
  deleteProcessoEtapaAction,
  saveProcessoAreaAction,
  deleteProcessoAreaAction,
} from "@/app/actions/crud";

interface AdminClientProps {
  initialUser?: {
    name: string;
    email: string;
    role: string;
  } | null;
  initialDbData?: any;
}

export function AdminClient({ initialUser, initialDbData }: AdminClientProps) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(
    initialUser ? true : null
  );
  const [userName, setUserName] = useState(initialUser?.name || "Camilly Meira");
  const [userRole, setUserRole] = useState(
    initialUser?.role || "Diretoria de Recursos Humanos"
  );

  // Global Data — Inicializado com prioridade no PostgreSQL
  const [members, setMembers] = useState<Member[]>(() => initialDbData?.members ?? []);
  const [comunicados, setComunicados] = useState<Comunicado[]>(() => initialDbData?.comunicados ?? []);
  const [events, setEvents] = useState<EventItem[]>(() => initialDbData?.events ?? []);
  const [pops, setPops] = useState<POPItem[]>(() => initialDbData?.pops ?? []);
  const [repoDocs, setRepoDocs] = useState<RepositoryDocItem[]>(() => initialDbData?.repositoryDocs ?? []);
  const [processoEtapas, setProcessoEtapas] = useState<ProcessoEtapaItem[]>(() => initialDbData?.processoEtapas ?? []);
  const [processoAreas, setProcessoAreas] = useState<ProcessoAreaItem[]>(() => initialDbData?.processoAreas ?? []);

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    "integrantes" | "pastas" | "comunicados" | "cronograma" | "pops" | "modelos" | "processo" | "contas"
  >("integrantes");

  // Filters
  const [memberSearch, setMemberSearch] = useState("");
  const [memberDeptFilter, setMemberDeptFilter] = useState("todos");
  const [isSavingMember, setIsSavingMember] = useState(false);

  const [selectedDossierMemberId, setSelectedDossierMemberId] = useState<number | null>(null);

  const [comSearch, setComSearch] = useState("");
  const [comCatFilter, setComCatFilter] = useState("todos");

  const [eventSearch, setEventSearch] = useState("");
  const [popSearch, setPopSearch] = useState("");
  const [repoDocSearch, setRepoDocSearch] = useState("");

  // Modals state
  const [activeModal, setActiveModal] = useState<
    | "member"
    | "comunicado"
    | "event"
    | "pop"
    | "popDetail"
    | "addDoc"
    | "editDoc"
    | "addFeedback"
    | "editFeedback"
    | "attendance"
    | "repoDoc"
    | "processoEtapa"
    | "processoArea"
    | "viewDoc"
    | null
  >(null);
  useDialogAccessibility(activeModal, () => setActiveModal(null));

  const [viewingDoc, setViewingDoc] = useState<DocumentItem | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editingComunicado, setEditingComunicado] = useState<Comunicado | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [editingPop, setEditingPop] = useState<POPItem | null>(null);
  const [selectedPopDetail, setSelectedPopDetail] = useState<POPItem | null>(null);
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [editingFeedback, setEditingFeedback] = useState<{ index: number; feedback: FeedbackItem } | null>(null);
  const [editingRepoDoc, setEditingRepoDoc] = useState<RepositoryDocItem | null>(null);
  const [editingProcessoEtapa, setEditingProcessoEtapa] = useState<ProcessoEtapaItem | null>(null);
  const [editingProcessoArea, setEditingProcessoArea] = useState<ProcessoAreaItem | null>(null);

  // Forms data
  const [newDocData, setNewDocData] = useState<{
    name: string;
    type: string;
    size: string;
    fileUrl?: string;
    fileName?: string;
  }>({ name: "", type: "Termo LGPD", size: "280 KB" });

  const [repoDocUpload, setRepoDocUpload] = useState<{
    fileUrl?: string;
    fileName?: string;
    fileSize?: string;
  }>({});
  const [repoDocLink, setRepoDocLink] = useState("");

  const handleRepoPdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      showToast("Por favor, selecione um arquivo em formato PDF (.pdf).", "warning");
      e.target.value = "";
      return;
    }

    const formattedSize =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setRepoDocUpload({
        fileUrl: dataUrl,
        fileName: file.name,
        fileSize: formattedSize,
      });
      showToast(`PDF "${file.name}" carregado com sucesso!`, "success");
    };
    reader.readAsDataURL(file);
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      showToast("Por favor, selecione um arquivo em formato PDF (.pdf).", "warning");
      e.target.value = "";
      return;
    }

    const formattedSize =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setNewDocData((prev) => ({
        ...prev,
        name: prev.name.trim() ? prev.name : file.name,
        size: formattedSize,
        fileUrl: dataUrl,
        fileName: file.name,
      }));
      showToast(`Arquivo "${file.name}" carregado com sucesso!`, "success");
    };
    reader.readAsDataURL(file);
  };
  const [newFeedbackData, setNewFeedbackData] = useState({ author: "Camilly Meira (Diretora de RH)", text: "" });
  const [attendanceData, setAttendanceData] = useState({ present: 25, total: 25, courses: 0, notes: "" });

  // Toast
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "success" | "info" | "warning" } | null>(null);

  const showToast = (text: string, type: "success" | "info" | "warning" = "info") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    const isAuth = initialUser ? true : AppStorage.isAuthenticated();
    setIsAuthenticated(isAuth);
    const user = initialUser || AppStorage.getAuthUser();
    if (user) {
      setUserName(user.name);
      setUserRole(user.role);
    }

    if (typeof window !== "undefined") {
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (
        tabParam &&
        ["integrantes", "pastas", "comunicados", "cronograma", "pops", "modelos", "processo", ...(initialUser?.role === "admin" ? ["contas"] : [])].includes(tabParam)
      ) {
        setActiveTab(tabParam as any);
      }
    }

    const loadAll = async () => {
      // 1. Se initialDbData foi passado pelo servidor (SSR), sincroniza diretamente
      if (initialDbData) {
        if (initialDbData.members) {
          setMembers(initialDbData.members);
          AppStorage.saveMembers(initialDbData.members, true);
        }
        if (initialDbData.comunicados) {
          setComunicados(initialDbData.comunicados);
          AppStorage.saveComunicados(initialDbData.comunicados, true);
        }
        if (initialDbData.events) {
          setEvents(initialDbData.events);
          AppStorage.saveEvents(initialDbData.events, true);
        }
        if (initialDbData.pops) {
          setPops(initialDbData.pops);
          AppStorage.savePOPs(initialDbData.pops, true);
        }
        if (initialDbData.repositoryDocs) {
          setRepoDocs(initialDbData.repositoryDocs);
          AppStorage.saveRepositoryDocs(initialDbData.repositoryDocs, true);
        }
        if (initialDbData.processoEtapas) {
          setProcessoEtapas(initialDbData.processoEtapas);
          AppStorage.saveProcessoEtapas(initialDbData.processoEtapas, true);
        }
        if (initialDbData.processoAreas) {
          setProcessoAreas(initialDbData.processoAreas);
          AppStorage.saveProcessoAreas(initialDbData.processoAreas, true);
        }
        if (initialDbData.members?.length > 0) {
          setSelectedDossierMemberId((prev) => (prev !== null ? prev : initialDbData.members[0].id));
        }
      } else {
        const m = AppStorage.getMembers();
        setMembers(m);
        setComunicados(AppStorage.getComunicados());
        setEvents(AppStorage.getEvents());
        setPops(AppStorage.getPOPs());
        setRepoDocs(AppStorage.getRepositoryDocs());
        setProcessoEtapas(AppStorage.getProcessoEtapas());
        setProcessoAreas(AppStorage.getProcessoAreas());

        if (m.length > 0) {
          setSelectedDossierMemberId((prev) => (prev !== null ? prev : m[0].id));
        }
      }

      // 2. Sincroniza com o PostgreSQL em background
      try {
        const res = await getDatabaseDataAction();
        if (res.success && res.data) {
          setMembers(res.data.members || []);
          AppStorage.saveMembers(res.data.members || [], true);
          setComunicados(res.data.comunicados || []);
          AppStorage.saveComunicados(res.data.comunicados || [], true);
          setEvents(res.data.events || []);
          AppStorage.saveEvents(res.data.events || [], true);
          setPops(res.data.pops || []);
          AppStorage.savePOPs(res.data.pops || [], true);
          setRepoDocs(res.data.repositoryDocs || []);
          AppStorage.saveRepositoryDocs(res.data.repositoryDocs || [], true);
          setProcessoEtapas(res.data.processoEtapas || []);
          AppStorage.saveProcessoEtapas(res.data.processoEtapas || [], true);
          setProcessoAreas(res.data.processoAreas || []);
          AppStorage.saveProcessoAreas(res.data.processoAreas || [], true);

          if ((res.data.members || []).length > 0) {
            setSelectedDossierMemberId((prev) =>
              prev !== null && res.data.members.some((x: any) => x.id === prev)
                ? prev
                : res.data.members[0].id
            );
          }
        }
      } catch (err) {
        console.error("Erro ao sincronizar com PostgreSQL:", err);
      }
    };
    loadAll();
  }, [initialUser, initialDbData]);

  const handleLogout = async () => {
    AppStorage.logout();
    await logoutAction();
    showToast("Sessão encerrada com sucesso.", "success");
    router.push("/login");
    router.refresh();
  };

  // Filtered lists
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchDept = memberDeptFilter === "todos" || m.department === memberDeptFilter;
      const matchSearch =
        !memberSearch ||
        m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.role.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.course.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.email.toLowerCase().includes(memberSearch.toLowerCase());
      return matchDept && matchSearch;
    });
  }, [members, memberDeptFilter, memberSearch]);

  const selectedDossierMember = useMemo(() => {
    return members.find((m) => m.id === selectedDossierMemberId) || members[0] || null;
  }, [members, selectedDossierMemberId]);

  const filteredComunicados = useMemo(() => {
    return comunicados.filter((c) => {
      const matchCat = comCatFilter === "todos" || c.category === comCatFilter;
      const matchSearch =
        !comSearch ||
        c.title.toLowerCase().includes(comSearch.toLowerCase()) ||
        c.summary.toLowerCase().includes(comSearch.toLowerCase()) ||
        c.author.toLowerCase().includes(comSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [comunicados, comCatFilter, comSearch]);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      return (
        !eventSearch ||
        e.title.toLowerCase().includes(eventSearch.toLowerCase()) ||
        e.description.toLowerCase().includes(eventSearch.toLowerCase()) ||
        e.tag.toLowerCase().includes(eventSearch.toLowerCase())
      );
    });
  }, [events, eventSearch]);

  const filteredPops = useMemo(() => {
    return pops.filter((p) => {
      return (
        !popSearch ||
        p.code.toLowerCase().includes(popSearch.toLowerCase()) ||
        p.title.toLowerCase().includes(popSearch.toLowerCase()) ||
        p.objective.toLowerCase().includes(popSearch.toLowerCase())
      );
    });
  }, [pops, popSearch]);

  const filteredRepoDocs = useMemo(() => {
    return repoDocs.filter((d) => {
      return (
        !repoDocSearch ||
        d.title.toLowerCase().includes(repoDocSearch.toLowerCase()) ||
        d.description.toLowerCase().includes(repoDocSearch.toLowerCase()) ||
        d.fileType.toLowerCase().includes(repoDocSearch.toLowerCase())
      );
    });
  }, [repoDocs, repoDocSearch]);

  // CRUD Member Actions
  const handleSaveMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingMember) return;
    setIsSavingMember(true);

    try {
      const formData = new FormData(e.currentTarget);
      const id = editingMember ? editingMember.id : Date.now();

      const rawBirth = ((formData.get("birthDate") as string) || "").trim();
      let formattedBirthDate = rawBirth;
      if (/^\d{4}-\d{2}-\d{2}/.test(rawBirth)) {
        const parts = rawBirth.split("T")[0].split("-");
        formattedBirthDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
      } else if (/^\d{8}$/.test(rawBirth)) {
        formattedBirthDate = `${rawBirth.slice(0, 2)}/${rawBirth.slice(2, 4)}/${rawBirth.slice(4)}`;
      }

      const rawRg = ((formData.get("rg") as string) || "").trim();
      let formattedRg = rawRg;
      const cleanRg = rawRg.replace(/[^0-9Xx]/g, "").toUpperCase();
      if (cleanRg.length === 9) {
        formattedRg = `${cleanRg.slice(0, 2)}.${cleanRg.slice(2, 5)}.${cleanRg.slice(5, 8)}-${cleanRg.slice(8)}`;
      }

      const rawCpf = ((formData.get("cpf") as string) || "").trim();
      let formattedCpf = rawCpf;
      const cleanCpf = rawCpf.replace(/\D/g, "");
      if (cleanCpf.length === 11) {
        formattedCpf = `${cleanCpf.slice(0, 3)}.${cleanCpf.slice(3, 6)}.${cleanCpf.slice(6, 9)}-${cleanCpf.slice(9)}`;
      }

      const newMember: Member = {
        id,
        name: (formData.get("name") as string) || "Integrante",
        role: (formData.get("role") as string) || "Membro",
        department: (formData.get("department") as DepartmentType) || "rh",
        departmentName:
          formData.get("department") === "diretoria"
            ? "Diretoria"
            : formData.get("department") === "financeiro"
            ? "Financeiro"
            : formData.get("department") === "marketing"
            ? "Marketing"
            : formData.get("department") === "projetos"
            ? "Projetos"
            : "Recursos Humanos",
        course: (formData.get("course") as string) || "Curso UniMetrocamp",
        semester: (formData.get("semester") as string) || "1º Semestre",
        entryDate: (formData.get("entryDate") as string) || "Fev / 2026",
        collegeEntryDate: (formData.get("collegeEntryDate") as string) || "",
        birthDate: formattedBirthDate,
        rg: formattedRg,
        cpf: formattedCpf,
        raca: (formData.get("raca") as string) || "",
        genero: (formData.get("genero") as string) || "",
        orientacaoSexual: (formData.get("orientacaoSexual") as string) || "",
        deficiencia: (formData.get("deficiencia") as string) || "",
        status: editingMember?.status || "Ativo",
        email: (formData.get("email") as string) || "nome@enactus.org.br",
        phone: (formData.get("phone") as string) || "(19) 99999-9999",
        linkedin: (formData.get("linkedin") as string) || "https://linkedin.com",
        hobby: (formData.get("hobby") as string) || "Projetos sociais",
        curiosity: (formData.get("curiosity") as string) || "Voluntário dedicado",
        avatarClass: (formData.get("avatarClass") as string) || "",
        documents: editingMember?.documents || [
          {
            id: Date.now(),
            name: `Termo_Voluntariado_${formData.get("name") || "Integrante"}.pdf`,
            type: "Contrato / Termo",
            date: new Date().toLocaleDateString("pt-BR"),
            size: "240 KB",
          },
        ],
        feedbacks: editingMember?.feedbacks || [],
        attendance: editingMember?.attendance || {
          percentage: "100%",
          present: 12,
          total: 12,
          courses: 0,
          notes: "Entrada regular no time.",
        },
      };

      // 1. Salvar e persistir no PostgreSQL
      const saveRes = await saveMemberAction(newMember);
      if (saveRes && saveRes.success && saveRes.memberId) {
        newMember.id = saveRes.memberId;
      }

      // 2. Atualizar estado local da UI e storage
      let updatedList: Member[];
      if (editingMember) {
        updatedList = members.map((m) => (m.id === editingMember.id ? newMember : m));
        showToast(`Integrante ${newMember.name} atualizado e salvo com sucesso!`, "success");
      } else {
        updatedList = [newMember, ...members];
        showToast(`Novo integrante ${newMember.name} cadastrado e salvo com sucesso!`, "success");
      }

      setMembers(updatedList);
      AppStorage.saveMembers(updatedList);

      if (selectedDossierMemberId === editingMember?.id) {
        setSelectedDossierMemberId(newMember.id);
      }

      setActiveModal(null);
      setEditingMember(null);
    } catch (err) {
      console.error("Erro ao salvar integrante:", err);
      showToast("Erro ao salvar os dados do integrante.", "warning");
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleDeleteMember = async (memberId: number) => {
    if (confirm("Tem certeza de que deseja remover este integrante do sistema de RH?")) {
      const updated = members.filter((m) => m.id !== memberId);
      setMembers(updated);
      AppStorage.saveMembers(updated);
      showToast("Integrante excluído do sistema.", "warning");
      if (selectedDossierMemberId === memberId && updated.length > 0) {
        setSelectedDossierMemberId(updated[0].id);
      }
      try {
        await deleteMemberAction(memberId);
      } catch (err) {
        console.error("Erro ao deletar no PostgreSQL:", err);
      }
    }
  };

  // CRUD Dossier Documents
  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDossierMember) return;
    const doc: DocumentItem = {
      id: Date.now(),
      name: newDocData.name.trim() || newDocData.fileName || "Documento.pdf",
      type: newDocData.type,
      date: new Date().toLocaleDateString("pt-BR"),
      size: newDocData.size || "240 KB",
      fileUrl: newDocData.fileUrl,
    };
    const updatedMember = {
      ...selectedDossierMember,
      documents: [doc, ...(selectedDossierMember.documents || [])],
    };
    const updatedMembers = members.map((m) => (m.id === selectedDossierMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setActiveModal(null);
    setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
    showToast(`Documento ${doc.name} anexado à pasta!`, "success");

    try {
      await saveMemberDocumentAction(selectedDossierMember.id, doc);
    } catch (err) {
      console.error("Erro ao salvar documento no PostgreSQL:", err);
    }
  };

  const handleSaveEditedDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDossierMember || !editingDoc) return;
    const updatedDoc: DocumentItem = {
      ...editingDoc,
      name: newDocData.name.trim(),
      type: newDocData.type,
      size: newDocData.size,
      fileUrl: newDocData.fileUrl || editingDoc.fileUrl,
    };
    const updatedDocs = (selectedDossierMember.documents || []).map((d) =>
      d.id === editingDoc.id ? updatedDoc : d
    );
    const updatedMember = {
      ...selectedDossierMember,
      documents: updatedDocs,
    };
    const updatedMembers = members.map((m) => (m.id === selectedDossierMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setActiveModal(null);
    setEditingDoc(null);
    setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
    showToast(`Documento ${updatedDoc.name} atualizado com sucesso!`, "success");

    try {
      await saveMemberDocumentAction(selectedDossierMember.id, updatedDoc);
    } catch (err) {
      console.error("Erro ao atualizar documento no PostgreSQL:", err);
    }
  };

  const handleDeleteDoc = async (memberId: number, docId: number) => {
    if (!confirm("Deseja realmente remover este documento da pasta?")) return;
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    const updatedDocs = (member.documents || []).filter((d) => d.id !== docId);
    const updatedMember = { ...member, documents: updatedDocs };
    const updatedMembers = members.map((m) => (m.id === memberId ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    showToast("Documento removido da pasta.", "info");

    try {
      await deleteMemberDocumentAction(docId);
    } catch (err) {
      console.error("Erro ao deletar documento no PostgreSQL:", err);
    }
  };

  // CRUD Dossier Feedbacks
  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDossierMember) return;
    const fb: FeedbackItem = {
      date: new Date().toLocaleDateString("pt-BR"),
      author: newFeedbackData.author.trim(),
      text: newFeedbackData.text.trim(),
    };
    const updatedMember = {
      ...selectedDossierMember,
      feedbacks: [fb, ...(selectedDossierMember.feedbacks || [])],
    };
    const updatedMembers = members.map((m) => (m.id === selectedDossierMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setActiveModal(null);
    setNewFeedbackData({ author: "Camilly Meira (Diretora de RH)", text: "" });
    showToast("Feedback registrado com sucesso no dossiê!", "success");

    try {
      await saveMemberFeedbackAction(selectedDossierMember.id, fb);
    } catch (err) {
      console.error("Erro ao salvar feedback no PostgreSQL:", err);
    }
  };

  const handleSaveEditedFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDossierMember || !editingFeedback) return;
    const updatedFb: FeedbackItem = {
      ...editingFeedback.feedback,
      author: newFeedbackData.author.trim(),
      text: newFeedbackData.text.trim(),
    };
    const updatedFeedbacks = (selectedDossierMember.feedbacks || []).map((f, i) =>
      i === editingFeedback.index ? updatedFb : f
    );
    const updatedMember = {
      ...selectedDossierMember,
      feedbacks: updatedFeedbacks,
    };
    const updatedMembers = members.map((m) => (m.id === selectedDossierMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setActiveModal(null);
    setEditingFeedback(null);
    setNewFeedbackData({ author: "Camilly Meira (Diretora de RH)", text: "" });
    showToast("Feedback atualizado com sucesso no dossiê!", "success");

    try {
      await saveMemberFeedbackAction(selectedDossierMember.id, updatedFb);
    } catch (err) {
      console.error("Erro ao atualizar feedback no PostgreSQL:", err);
    }
  };

  const handleDeleteFeedback = async (memberId: number, index: number) => {
    if (!confirm("Deseja realmente remover este feedback do dossiê?")) return;
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    const fbToDelete = (member.feedbacks || [])[index];
    const updatedFeedbacks = (member.feedbacks || []).filter((_, i) => i !== index);
    const updatedMember = { ...member, feedbacks: updatedFeedbacks };
    const updatedMembers = members.map((m) => (m.id === memberId ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    showToast("Feedback removido do dossiê.", "info");

    if (fbToDelete?.id) {
      try {
        await deleteMemberFeedbackAction(fbToDelete.id);
      } catch (err) {
        console.error("Erro ao excluir feedback no PostgreSQL:", err);
      }
    }
  };

  // CRUD Attendance
  const handleSaveAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDossierMember) return;
    const pct =
      attendanceData.total > 0
        ? `${Math.round((attendanceData.present / attendanceData.total) * 100)}%`
        : "100%";
    const attInfo = {
      percentage: pct,
      present: Number(attendanceData.present),
      total: Number(attendanceData.total),
      courses: Number(attendanceData.courses || 0),
      notes: attendanceData.notes || selectedDossierMember.attendance?.notes || "Frequência atualizada pela coordenação de RH.",
    };
    const updatedMember = {
      ...selectedDossierMember,
      attendance: attInfo,
    };
    const updatedMembers = members.map((m) => (m.id === selectedDossierMember.id ? updatedMember : m));
    setMembers(updatedMembers);
    AppStorage.saveMembers(updatedMembers);
    setActiveModal(null);
    showToast("Frequência e assiduidade atualizadas com sucesso!", "success");

    try {
      await saveMemberAttendanceAction(selectedDossierMember.id, attInfo);
    } catch (err) {
      console.error("Erro ao atualizar assiduidade no PostgreSQL:", err);
    }
  };

  // CRUD Comunicado
  const handleSaveComunicado = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingComunicado ? editingComunicado.id : Date.now();
    const category = (formData.get("category") as ComunicadoCategory) || "geral";
    const categoryName =
      category === "urgentes"
        ? "Urgentes"
        : category === "cursos"
        ? "Cursos"
        : category === "eventos"
        ? "Eventos"
        : "Geral";

    const newCom: Comunicado = {
      id,
      title: (formData.get("title") as string) || "Comunicado",
      category,
      categoryName,
      date: (formData.get("date") as string) || new Date().toLocaleDateString("pt-BR"),
      priority: (formData.get("priority") as ComunicadoPriority) || "Normal",
      author: (formData.get("author") as string) || "Diretoria de RH",
      authorAvatar: "RH",
      summary: (formData.get("summary") as string) || "",
      content: (formData.get("content") as string) || "",
    };

    let updated: Comunicado[];
    if (editingComunicado) {
      updated = comunicados.map((c) => (c.id === editingComunicado.id ? newCom : c));
      showToast("Comunicado atualizado!", "success");
    } else {
      updated = [newCom, ...comunicados];
      showToast("Novo comunicado publicado!", "success");
    }

    setComunicados(updated);
    AppStorage.saveComunicados(updated);
    setActiveModal(null);
    setEditingComunicado(null);

    try {
      await saveComunicadoAction(newCom);
      router.refresh();
    } catch (err) {
      console.error("Erro ao salvar comunicado no PostgreSQL:", err);
    }
  };

  const handleDeleteComunicado = async (comId: number) => {
    if (confirm("Deseja realmente excluir este comunicado oficial?")) {
      const updated = comunicados.filter((c) => c.id !== comId);
      setComunicados(updated);
      AppStorage.saveComunicados(updated);
      showToast("Comunicado excluído do portal.", "warning");

      try {
        await deleteComunicadoAction(comId);
      } catch (err) {
        console.error("Erro ao excluir comunicado no PostgreSQL:", err);
      }
    }
  };

  // CRUD Event
  const handleSaveEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingEvent ? editingEvent.id : Date.now();
    const isUrgent = !!formData.get("isUrgent");

    const newEvt: EventItem = {
      id,
      title: (formData.get("title") as string) || "Evento",
      day: (formData.get("day") as string) || "15",
      month: (formData.get("month") as string) || "Out",
      timeLocation: (formData.get("timeLocation") as string) || "19h30 • Online",
      tag: (formData.get("tag") as string) || "Atividade RH",
      isUrgent,
      description: (formData.get("description") as string) || "",
    };

    let updated: EventItem[];
    if (editingEvent) {
      updated = events.map((ev) => (ev.id === editingEvent.id ? newEvt : ev));
      showToast("Evento atualizado!", "success");
    } else {
      updated = [...events, newEvt];
      showToast("Novo evento adicionado ao cronograma!", "success");
    }

    setEvents(updated);
    AppStorage.saveEvents(updated);
    setActiveModal(null);
    setEditingEvent(null);

    try {
      await saveEventAction(newEvt);
    } catch (err) {
      console.error("Erro ao salvar evento no PostgreSQL:", err);
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (confirm("Remover evento do cronograma?")) {
      const updated = events.filter((e) => e.id !== id);
      setEvents(updated);
      AppStorage.saveEvents(updated);
      showToast("Evento removido.", "info");

      try {
        await deleteEventAction(id);
      } catch (err) {
        console.error("Erro ao deletar evento no PostgreSQL:", err);
      }
    }
  };

  // CRUD POP
  const handleSavePop = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingPop ? editingPop.id : Date.now();
    const stepsRaw = (formData.get("steps") as string) || "";
    const steps = stepsRaw.split("\n").map((s) => s.trim()).filter(Boolean);

    const newPop: POPItem = {
      id,
      code: (formData.get("code") as string) || "DOC-RH-00",
      title: (formData.get("title") as string) || "Procedimento",
      responsible: (formData.get("responsible") as string) || "Diretoria de RH",
      objective: (formData.get("objective") as string) || "",
      steps,
      documents: (formData.get("documents") as string) || "",
    };

    let updated: POPItem[];
    if (editingPop) {
      updated = pops.map((p) => (p.id === editingPop.id ? newPop : p));
      showToast("Documento de RH atualizado!", "success");
    } else {
      updated = [...pops, newPop];
      showToast("Novo Documento do RH cadastrado!", "success");
    }

    setPops(updated);
    AppStorage.savePOPs(updated);
    setActiveModal(null);
    setEditingPop(null);

    try {
      await savePopAction(newPop);
    } catch (err) {
      console.error("Erro ao salvar POP no PostgreSQL:", err);
    }
  };

  const handleDeletePop = async (popId: number) => {
    if (confirm("Deseja realmente excluir este POP do sistema?")) {
      const updated = pops.filter((p) => p.id !== popId);
      setPops(updated);
      AppStorage.savePOPs(updated);
      showToast("POP excluído com sucesso.", "warning");

      try {
        await deletePopAction(popId);
      } catch (err) {
        console.error("Erro ao excluir POP no PostgreSQL:", err);
      }
    }
  };

  // CRUD Modelos Oficiais / Documentos do Repositório
  const handleSaveRepoDoc = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingRepoDoc ? editingRepoDoc.id : Date.now();

    const fileType =
      (formData.get("fileType") as string) ||
      (repoDocUpload.fileUrl ? "PDF" : repoDocLink.trim() ? "Link" : "PDF");
    const rawLink = (formData.get("linkUrl") as string) || repoDocLink;
    const linkUrl = rawLink?.trim() || undefined;
    const fileUrl = repoDocUpload.fileUrl || editingRepoDoc?.fileUrl;

    const title =
      (formData.get("title") as string) ||
      (repoDocUpload.fileName?.replace(/\.pdf$/i, "") || "Modelo Oficial");
    const calculatedMeta = repoDocUpload.fileSize
      ? `PDF • ${repoDocUpload.fileSize}`
      : linkUrl
      ? "Link de Acesso Externo"
      : editingRepoDoc?.meta || `${fileType} • Oficial`;

    const newDoc: RepositoryDocItem = {
      id,
      title,
      description: (formData.get("description") as string) || "",
      meta: calculatedMeta,
      icon: linkUrl && !fileUrl ? "fas fa-external-link-alt" : (editingRepoDoc?.icon || "fas fa-file-pdf"),
      fileType,
      fileUrl,
      linkUrl,
    };

    let updated: RepositoryDocItem[];
    if (editingRepoDoc) {
      updated = repoDocs.map((d) => (d.id === editingRepoDoc.id ? newDoc : d));
      showToast("Modelo oficial atualizado!", "success");
    } else {
      updated = [...repoDocs, newDoc];
      showToast("Novo modelo oficial cadastrado!", "success");
    }

    setRepoDocs(updated);
    AppStorage.saveRepositoryDocs(updated);
    setActiveModal(null);
    setEditingRepoDoc(null);
    setRepoDocUpload({});
    setRepoDocLink("");

    try {
      await saveRepositoryDocAction(newDoc);
    } catch (err) {
      console.error("Erro ao salvar modelo oficial no PostgreSQL:", err);
    }
  };

  const handleDeleteRepoDoc = async (docId: number) => {
    if (confirm("Deseja realmente remover este modelo do repositório oficial?")) {
      const updated = repoDocs.filter((d) => d.id !== docId);
      setRepoDocs(updated);
      AppStorage.saveRepositoryDocs(updated);
      showToast("Modelo oficial removido.", "info");

      try {
        await deleteRepositoryDocAction(docId);
      } catch (err) {
        console.error("Erro ao deletar modelo no PostgreSQL:", err);
      }
    }
  };

  // CRUD Processo Seletivo (Etapas)
  const handleSaveProcessoEtapa = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingProcessoEtapa ? editingProcessoEtapa.id : Date.now();

    const newEtapa: ProcessoEtapaItem = {
      id,
      stepNumber: (formData.get("stepNumber") as string) || "01",
      title: (formData.get("title") as string) || "Etapa",
      description: (formData.get("description") as string) || "",
      order: Number(formData.get("order")) || 1,
    };

    let updated: ProcessoEtapaItem[];
    if (editingProcessoEtapa) {
      updated = processoEtapas.map((et) => (et.id === editingProcessoEtapa.id ? newEtapa : et));
      showToast("Etapa do processo seletivo atualizada!", "success");
    } else {
      updated = [...processoEtapas, newEtapa];
      showToast("Nova etapa adicionada ao processo seletivo!", "success");
    }

    setProcessoEtapas(updated);
    AppStorage.saveProcessoEtapas(updated);
    setActiveModal(null);
    setEditingProcessoEtapa(null);

    try {
      await saveProcessoEtapaAction(newEtapa);
    } catch (err) {
      console.error("Erro ao salvar etapa no PostgreSQL:", err);
    }
  };

  const handleDeleteProcessoEtapa = async (etapaId: number) => {
    if (confirm("Remover esta etapa do processo seletivo?")) {
      const updated = processoEtapas.filter((e) => e.id !== etapaId);
      setProcessoEtapas(updated);
      AppStorage.saveProcessoEtapas(updated);
      showToast("Etapa removida.", "info");

      try {
        await deleteProcessoEtapaAction(etapaId);
      } catch (err) {
        console.error("Erro ao deletar etapa no PostgreSQL:", err);
      }
    }
  };

  // CRUD Processo Seletivo (Áreas com Vagas)
  const handleSaveProcessoArea = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingProcessoArea ? editingProcessoArea.id : Date.now();

    const newArea: ProcessoAreaItem = {
      id,
      title: (formData.get("title") as string) || "Área",
      description: (formData.get("description") as string) || "",
      icon: editingProcessoArea?.icon || (formData.get("icon") as string) || "fas fa-users",
      order: Number(formData.get("order")) || 1,
    };

    let updated: ProcessoAreaItem[];
    if (editingProcessoArea) {
      updated = processoAreas.map((a) => (a.id === editingProcessoArea.id ? newArea : a));
      showToast("Área com vaga atualizada!", "success");
    } else {
      updated = [...processoAreas, newArea];
      showToast("Nova área com vagas adicionada!", "success");
    }

    setProcessoAreas(updated);
    AppStorage.saveProcessoAreas(updated);
    setActiveModal(null);
    setEditingProcessoArea(null);

    try {
      await saveProcessoAreaAction(newArea);
    } catch (err) {
      console.error("Erro ao salvar área no PostgreSQL:", err);
    }
  };

  const handleDeleteProcessoArea = async (areaId: number) => {
    if (confirm("Remover esta área do processo seletivo?")) {
      const updated = processoAreas.filter((a) => a.id !== areaId);
      setProcessoAreas(updated);
      AppStorage.saveProcessoAreas(updated);
      showToast("Área removida.", "info");

      try {
        await deleteProcessoAreaAction(areaId);
      } catch (err) {
        console.error("Erro ao deletar área no PostgreSQL:", err);
      }
    }
  };

  // Helper classes
  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case "urgentes":
      case "urgente":
        return "badge-urgent";
      case "cursos":
      case "curso":
      case "treinamento":
      case "processo":
        return "badge-training";
      case "eventos":
      case "evento":
        return "badge-event";
      case "geral":
      default:
        return "badge-general";
    }
  };

  if (isAuthenticated === false) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(48, 51, 60, 0.95)",
          color: "#fff",
          zIndex: 99999,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "20px",
        }}
      >
        <div
          style={{
            background: "#fff",
            color: "#30333c",
            padding: "35px",
            borderRadius: "12px",
            maxWidth: "480px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
          }}
        >
          <i
            className="fas fa-shield-alt"
            style={{ fontSize: "3rem", color: "#6f1476", marginBottom: "15px", display: "block" }}
          ></i>
          <h2 style={{ fontFamily: "'Montserrat',sans-serif", color: "#6f1476", marginBottom: "10px" }}>
            Acesso Restrito ao RH
          </h2>
          <p style={{ fontSize: "0.9rem", color: "#6c757d", marginBottom: "20px", lineHeight: 1.5 }}>
            Você precisa estar autenticado como membro ou liderança da equipe de <strong>Recursos Humanos</strong> para acessar este ambiente administrativo.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href="/login"
              style={{
                background: "#6f1476",
                color: "#fff",
                padding: "10px 24px",
                borderRadius: "6px",
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <i className="fas fa-sign-in-alt"></i> Ir para a Página de Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-body">
      {/* =======================================================================
           NAVBAR SUPERIOR ADMINISTRATIVA
           ======================================================================= */}
      <header className="admin-navbar">
        <div className="container admin-navbar-inner">
          {/* Marca do Painel */}
          <div className="admin-brand">
            <Link href="/admin">
              <img src="/logo-rh-enactus-clean.svg" alt="RH Enactus UniMetrocamp" />
            </Link>
            <div className="admin-brand-info">
              <span className="admin-brand-title">Painel de Gestão do RH</span>
              <span className="admin-brand-subtitle">Time Enactus UniMetrocamp Wyden</span>
            </div>
          </div>

          {/* Informações do Usuário Conectado e Ações */}
          <div className="admin-user-nav">
            <div className="admin-user-badge">
              <div className="admin-avatar" id="adminUserAvatar">
                {userName.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
              </div>
              <div className="admin-user-details">
                <span className="admin-user-name" id="adminUserName">
                  {userName}
                </span>
                <span className="admin-user-role" id="adminUserRole">
                  {userRole}
                </span>
              </div>
            </div>

            <Link href="/" className="btn-admin-portal" target="_blank" title="Abrir portal público em nova aba">
              <i className="fas fa-external-link-alt"></i> Ver Portal
            </Link>

            <button type="button" className="btn-admin-logout" id="btnLogoutAdmin" title="Encerrar sessão de RH" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt"></i> Sair
            </button>
          </div>
        </div>
      </header>

      {/* =======================================================================
           BANNER DE BOAS-VINDAS & MÉTRICAS GERAIS
           ======================================================================= */}
      <section className="admin-hero-banner">
        <div className="container admin-hero-content">
          <div className="admin-hero-text">
            <h1>Pessoas e rotina do time</h1>
          </div>

          <div className="admin-quick-stats">
            <div className="admin-stat-box">
              <i className="fas fa-users admin-stat-icon"></i>
              <div className="admin-stat-info">
                <span className="admin-stat-number" id="metricTotalMembers">
                  {members.length}
                </span>
                <span className="admin-stat-label">Total de Integrantes</span>
              </div>
            </div>

            <div className="admin-stat-box">
              <i className="fas fa-bullhorn admin-stat-icon"></i>
              <div className="admin-stat-info">
                <span className="admin-stat-number" id="metricTotalComs">
                  {comunicados.length}
                </span>
                <span className="admin-stat-label">Comunicados</span>
              </div>
            </div>

            <div className="admin-stat-box">
              <i className="far fa-calendar-alt admin-stat-icon"></i>
              <div className="admin-stat-info">
                <span className="admin-stat-number" id="metricTotalEvents">
                  {events.length}
                </span>
                <span className="admin-stat-label">Prazos & Eventos</span>
              </div>
            </div>



            <div className="admin-stat-box">
              <i className="fas fa-file-signature admin-stat-icon"></i>
              <div className="admin-stat-info">
                <span className="admin-stat-number">
                  {repoDocs.length}
                </span>
                <span className="admin-stat-label">Modelos Oficiais</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================================
           BARRA DE NAVEGAÇÃO ENTRE OS MÓDULOS DE RH
           ======================================================================= */}
      <nav className="admin-tabs-bar">
        <div className="container">
          <ul className="admin-tabs-list">
            <li>
              <button
                type="button"
                className={`admin-tab-btn ${activeTab === "integrantes" ? "active" : ""}`}
                onClick={() => setActiveTab("integrantes")}
              >
                <i className="fas fa-user-friends"></i>
                <span>Integrantes</span>
                <span className="admin-tab-pill" id="tabCountMembers">
                  {members.length}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`admin-tab-btn ${activeTab === "pastas" ? "active" : ""}`}
                onClick={() => setActiveTab("pastas")}
              >
                <i className="fas fa-folder-open"></i>
                <span>Pastas do time</span>
                <span className="admin-tab-pill" id="tabCountDossiers">
                  {members.length}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`admin-tab-btn ${activeTab === "comunicados" ? "active" : ""}`}
                onClick={() => setActiveTab("comunicados")}
              >
                <i className="fas fa-bullhorn"></i>
                <span>Comunicados</span>
                <span className="admin-tab-pill" id="tabCountComs">
                  {comunicados.length}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`admin-tab-btn ${activeTab === "cronograma" ? "active" : ""}`}
                onClick={() => setActiveTab("cronograma")}
              >
                <i className="far fa-calendar-check"></i>
                <span>Agenda</span>
                <span className="admin-tab-pill" id="tabCountEvents">
                  {events.length}
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                className={`admin-tab-btn ${activeTab === "modelos" ? "active" : ""}`}
                onClick={() => setActiveTab("modelos")}
              >
                <i className="fas fa-file-signature"></i>
                <span>Documentos</span>
                <span className="admin-tab-pill">
                  {repoDocs.length}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`admin-tab-btn ${activeTab === "processo" ? "active" : ""}`}
                onClick={() => setActiveTab("processo")}
              >
                <i className="fas fa-user-check"></i>
                <span>Processo Seletivo</span>
                <span className="admin-tab-pill">
                  {processoEtapas.length}
                </span>
              </button>
            </li>
            {initialUser?.role === "admin" && <li>
              <button type="button" className={`admin-tab-btn ${activeTab === "contas" ? "active" : ""}`} aria-pressed={activeTab === "contas"} onClick={() => setActiveTab("contas")}>
                <i className="fas fa-user-shield" aria-hidden="true" /><span>Contas</span>
              </button>
            </li>}
          </ul>
        </div>
      </nav>

      {/* =======================================================================
           CONTEÚDO PRINCIPAL DOS MÓDULOS
           ======================================================================= */}
      <main className="admin-main-area">
        <div className="container">
          {activeTab === "contas" && initialUser?.role === "admin" && <AccountsPanel />}
          {/* =====================================================================
               MÓDULO 1: INTEGRANTES
               ===================================================================== */}
          {activeTab === "integrantes" && (
            <section className="admin-pane active" id="pane-integrantes">
              {/* Barra de Ferramentas */}
              <div className="module-toolbar">
                <div className="module-toolbar-left">
                  <div className="admin-search-box">
                    <i className="fas fa-search"></i>
                    <input
                      type="text"
                      id="adminMemberSearch"
                      placeholder="Buscar integrante por nome, cargo, curso ou e-mail..."
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                    />
                  </div>

                  <select
                    className="admin-select-filter"
                    id="adminMemberDeptFilter"
                    value={memberDeptFilter}
                    onChange={(e) => setMemberDeptFilter(e.target.value)}
                  >
                    <option value="todos">Todas as Áreas</option>
                    <option value="diretoria">Diretoria</option>
                    <option value="financeiro">Financeiro</option>
                    <option value="marketing">Marketing</option>
                    <option value="projetos">Projetos</option>
                    <option value="rh">Recursos Humanos</option>
                  </select>
                </div>

                <div className="module-toolbar-right">
                  <button
                    type="button"
                    className="btn-admin-add"
                    onClick={() => {
                      setEditingMember(null);
                      setActiveModal("member");
                    }}
                  >
                    <i className="fas fa-user-plus"></i> Novo Integrante
                  </button>
                </div>
              </div>

              {/* Tabela de Integrantes */}
              <div className="admin-table-card">
                <div className="admin-table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Integrante</th>
                        <th>Cargo / Função</th>
                        <th>Área</th>
                        <th>Curso / Período</th>
                        <th>Assiduidade / Docs</th>
                        <th style={{ textAlign: "right" }}>Ações de RH</th>
                      </tr>
                    </thead>
                    <tbody id="membersTableBody">
                      {filteredMembers.map((m) => {
                        const initials = m.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
                        return (
                          <tr key={m.id}>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <div className={`member-avatar ${m.avatarClass || ""}`} style={{ width: "34px", height: "34px", fontSize: "0.85rem" }}>
                                  {initials}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>{m.name}</div>
                                  <div style={{ fontSize: "0.75rem", color: "var(--color-muted)" }}>{m.email}</div>
                                </div>
                              </div>
                            </td>
                            <td>{m.role}</td>
                            <td>{m.departmentName}</td>
                            <td>
                              {m.course} ({m.semester})
                            </td>
                            <td>
                              <strong>{m.attendance?.percentage || "100%"}</strong> • {m.documents?.length || 0} docs
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  title="Acessar Dossiê"
                                  onClick={() => {
                                    setSelectedDossierMemberId(m.id);
                                    setActiveTab("pastas");
                                  }}
                                >
                                  <i className="fas fa-folder-open"></i> Dossiê
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  title="Editar"
                                  onClick={() => {
                                    setEditingMember(m);
                                    setActiveModal("member");
                                  }}
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  title="Excluir"
                                  style={{ color: "#dc3545", borderColor: "#f5c2c7" }}
                                  onClick={() => handleDeleteMember(m.id)}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* =====================================================================
               MÓDULO 2: PASTAS INDIVIDUAIS DOS MEMBROS (DOSSIÊ DIGITAL)
               ===================================================================== */}
          {activeTab === "pastas" && (
            <section className="admin-pane active" id="pane-pastas">
              <div className="dossier-layout">
                {/* Lista Lateral de Integrantes */}
                <aside className="dossier-sidebar">
                  <div className="dossier-sidebar-title">
                    <i className="fas fa-users-cog"></i> Selecione o Integrante
                  </div>
                  <div className="dossier-members-list" id="dossierMembersList">
                    {members.map((m) => {
                      const isSelected = m.id === selectedDossierMember?.id;
                      const initials = m.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
                      return (
                        <div
                          key={m.id}
                          className={`dossier-member-item ${isSelected ? "active" : ""}`}
                          onClick={() => setSelectedDossierMemberId(m.id)}
                        >
                          <div className={`dossier-item-avatar ${m.avatarClass || ""}`}>{initials}</div>
                          <div className="dossier-item-info">
                            <div className="dossier-item-name">{m.name}</div>
                            <div className="dossier-item-role">{m.role}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </aside>

                {/* Detalhes do Dossiê do Integrante Selecionado */}
                <div id="dossierDetailsContainer">
                  {selectedDossierMember ? (
                    <div className="dossier-details-card">
                      {/* Topo do Dossiê */}
                      <div className="dossier-card-header">
                        <div className="dossier-header-main">
                          <div className={`dossier-big-avatar ${selectedDossierMember.avatarClass || ""}`}>
                            {selectedDossierMember.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                          </div>
                          <div className="dossier-header-title">
                            <h2>
                              {selectedDossierMember.name}
                            </h2>
                            <div className="dossier-header-meta">
                              <span><i className="fas fa-briefcase"></i> {selectedDossierMember.role}</span>
                              <span><i className="fas fa-users"></i> {selectedDossierMember.departmentName}</span>
                              <span><i className="fas fa-graduation-cap"></i> {selectedDossierMember.course} ({selectedDossierMember.semester})</span>
                              <span><i className="far fa-calendar-alt"></i> Entrada Time: {selectedDossierMember.entryDate}</span>
                              {selectedDossierMember.collegeEntryDate && (
                                <span><i className="fas fa-university"></i> Entrada Faculdade: {selectedDossierMember.collegeEntryDate}</span>
                              )}
                              {selectedDossierMember.birthDate && (
                                <span style={{ color: "#dc2626", fontWeight: 700 }}>
                                  Data de Nascimento: {selectedDossierMember.birthDate}
                                </span>
                              )}
                              {selectedDossierMember.rg && (
                                <span style={{ color: "#dc2626", fontWeight: 700 }}>
                                  RG: {selectedDossierMember.rg}
                                </span>
                              )}
                              {selectedDossierMember.cpf && (
                                <span style={{ color: "#dc2626", fontWeight: 700 }}>
                                  CPF: {selectedDossierMember.cpf}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div>
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setEditingMember(selectedDossierMember);
                              setActiveModal("member");
                            }}
                          >
                            <i className="fas fa-user-edit"></i> Editar Dados Cadastrais
                          </button>
                        </div>
                      </div>

                      {/* Seção 1: Documentos da Pasta */}
                      <div className="dossier-section-title">
                        <span><i className="fas fa-folder"></i> Documentos & Termos Oficiais da Pasta</span>
                        <button className="btn btn-primary btn-sm" onClick={() => setActiveModal("addDoc")}>
                          <i className="fas fa-file-upload"></i> Anexar Documento
                        </button>
                      </div>

                      {(selectedDossierMember.documents || []).length === 0 ? (
                        <div style={{ background: "#fafbfc", border: "1px dashed var(--color-border)", borderRadius: "var(--radius-sm)", padding: "24px", textAlign: "center", color: "var(--color-muted)", marginBottom: "24px" }}>
                          <i className="fas fa-file-excel" style={{ fontSize: "1.8rem", marginBottom: "8px", display: "block" }}></i>
                          Nenhum documento anexado a esta pasta ainda.
                        </div>
                      ) : (
                        <div className="dossier-docs-grid">
                          {selectedDossierMember.documents?.map((doc) => (
                            <div key={doc.id} className="dossier-doc-card">
                              <div>
                                <div className="dossier-doc-top">
                                  <i className="fas fa-file-pdf dossier-doc-icon"></i>
                                  <div>
                                    <div className="dossier-doc-name">{doc.name}</div>
                                    <div className="dossier-doc-meta">{doc.type} • {doc.date} • {doc.size}</div>
                                  </div>
                                </div>
                              </div>
                              <div className="dossier-doc-actions">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setViewingDoc(doc);
                                    setActiveModal("viewDoc");
                                  }}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    color: "var(--enactus-purple)",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    padding: 0,
                                    fontFamily: "inherit",
                                    fontSize: "0.88rem",
                                  }}
                                >
                                  <i className="fas fa-eye"></i> Ver
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingDoc(doc);
                                    setNewDocData({
                                      name: doc.name,
                                      type: doc.type,
                                      size: doc.size,
                                    });
                                    setActiveModal("editDoc");
                                  }}
                                  style={{ background: "none", border: "none", color: "var(--enactus-purple)", fontWeight: 600, cursor: "pointer" }}
                                >
                                  <i className="fas fa-edit"></i> Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDoc(selectedDossierMember.id, doc.id)}
                                  style={{ background: "none", border: "none", color: "#dc3545", fontWeight: 600, cursor: "pointer" }}
                                >
                                  <i className="fas fa-trash-alt"></i> Excluir
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}


                      {/* Seção 3: Assiduidade & Horas Complementares */}
                      <div className="dossier-section-title">
                        <span><i className="fas fa-user-clock"></i> Assiduidade & Cômputo Semestral</span>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setAttendanceData({
                              present: selectedDossierMember.attendance?.present || 20,
                              total: selectedDossierMember.attendance?.total || 22,
                              courses: selectedDossierMember.attendance?.courses || 0,
                              notes: selectedDossierMember.attendance?.notes || "",
                            });
                            setActiveModal("attendance");
                          }}
                        >
                          <i className="fas fa-edit"></i> Atualizar Frequência
                        </button>
                      </div>

                      <div className="dossier-attendance-box">
                        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                          <div className="attendance-percentage">{selectedDossierMember.attendance?.percentage || "100%"}</div>
                          <div>
                            <div style={{ fontWeight: 700, color: "var(--color-dark)", fontSize: "0.95rem" }}>Assiduidade Geral no Semestre</div>
                            <div style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                              {selectedDossierMember.attendance?.present || 0} presenças de um total de {selectedDossierMember.attendance?.total || 0} reuniões convocadas • {selectedDossierMember.attendance?.courses || 0} cursos realizados
                            </div>
                            <div style={{ fontSize: "0.8rem", color: "var(--color-dark-subtle)", marginTop: "4px" }}>
                              <em>{selectedDossierMember.attendance?.notes || "Frequência em conformidade para validação acadêmica."}</em>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Seção 4: Dados Pessoais & Documentação Confidencial */}
                      <div className="dossier-section-title" style={{ marginTop: "24px" }}>
                        <span style={{ color: "#dc2626" }}><i className="fas fa-user-shield"></i> Dados Pessoais & Documentação Confidencial <i className="fas fa-lock" style={{ fontSize: "0.85rem" }}></i></span>
                      </div>

                      <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "var(--radius-sm)", padding: "18px", marginBottom: "16px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", fontSize: "0.88rem" }}>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              Data de Nascimento
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.birthDate || "Não informada"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              RG
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.rg || "Não informado"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              CPF
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.cpf || "Não informado"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              <i className="far fa-envelope" style={{ marginRight: "6px" }}></i> E-mail <i className="fas fa-lock" style={{ fontSize: "0.75rem" }}></i>
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.email || "Não informado"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              <i className="fab fa-whatsapp" style={{ marginRight: "6px" }}></i> Telefone / WhatsApp <i className="fas fa-lock" style={{ fontSize: "0.75rem" }}></i>
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.phone || "Não informado"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Seção 5: Dados Sensíveis (Diversidade & Inclusão) */}
                      <div className="dossier-section-title" style={{ marginTop: "16px" }}>
                        <span style={{ color: "#dc2626" }}><i className="fas fa-shield-alt"></i> Dados Sensíveis (Diversidade & Inclusão) <i className="fas fa-lock" style={{ fontSize: "0.85rem" }}></i></span>
                      </div>

                      <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "var(--radius-sm)", padding: "18px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", fontSize: "0.88rem" }}>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              <i className="fas fa-users" style={{ marginRight: "6px" }}></i> Raça / Etnia <i className="fas fa-lock" style={{ fontSize: "0.75rem" }}></i>
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.raca || "Não informado"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              <i className="fas fa-venus-mars" style={{ marginRight: "6px" }}></i> Gênero <i className="fas fa-lock" style={{ fontSize: "0.75rem" }}></i>
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.genero || "Não informado"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              <i className="fas fa-heart" style={{ marginRight: "6px" }}></i> Orientação Sexual <i className="fas fa-lock" style={{ fontSize: "0.75rem" }}></i>
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.orientacaoSexual || "Não informado"}</span>
                          </div>
                          <div>
                            <span style={{ color: "#991b1b", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                              <i className="fas fa-universal-access" style={{ marginRight: "6px" }}></i> Tem Deficiência? (PCD) <i className="fas fa-lock" style={{ fontSize: "0.75rem" }}></i>
                            </span>
                            <span style={{ color: "#dc2626", fontWeight: 600 }}>{selectedDossierMember.deficiencia || "Não informado"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ background: "#fff", padding: "40px", textAlign: "center", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", color: "var(--color-muted)" }}>
                      Selecione um integrante na lista lateral para abrir a pasta digital.
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* =====================================================================
               MÓDULO 3: COMUNICADOS OFICIAIS
               ===================================================================== */}
          {activeTab === "comunicados" && (
            <section className="admin-pane active" id="pane-comunicados">
              {/* Barra de Ferramentas de Comunicados */}
              <div className="module-toolbar">
                <div className="module-toolbar-left">
                  <div className="admin-search-box">
                    <i className="fas fa-search"></i>
                    <input
                      type="text"
                      id="adminComSearch"
                      placeholder="Buscar avisos e comunicados..."
                      value={comSearch}
                      onChange={(e) => setComSearch(e.target.value)}
                    />
                  </div>

                  <select
                    className="admin-select-filter"
                    id="adminComCatFilter"
                    value={comCatFilter}
                    onChange={(e) => setComCatFilter(e.target.value)}
                  >
                    <option value="todos">Todas as Categorias</option>
                    <option value="cursos">Cursos & Capacitações</option>
                    <option value="eventos">Eventos & Workshops</option>
                    <option value="geral">Geral & Avisos</option>
                    <option value="urgentes">Urgentes</option>
                  </select>
                </div>

                <div className="module-toolbar-right">
                  <button
                    type="button"
                    className="btn-admin-add"
                    onClick={() => {
                      setEditingComunicado(null);
                      setActiveModal("comunicado");
                    }}
                  >
                    <i className="fas fa-plus-circle"></i> Novo Comunicado
                  </button>
                </div>
              </div>

              {/* Tabela de Comunicados */}
              <div className="admin-table-card">
                <div className="admin-table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Título & Resumo</th>
                        <th>Categoria</th>
                        <th>Prioridade</th>
                        <th>Emissor / Setor</th>
                        <th>Publicação</th>
                        <th style={{ textAlign: "right" }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody id="comunicadosTableBody">
                      {filteredComunicados.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>{c.title}</div>
                            <div style={{ fontSize: "0.78rem", color: "var(--color-muted)", marginTop: "2px" }}>{c.summary}</div>
                          </td>
                          <td>
                            <span className={`badge ${getCategoryBadgeClass(c.category)}`}>{c.categoryName}</span>
                          </td>
                          <td>
                            <span className="badge badge-general">{c.priority}</span>
                          </td>
                          <td>{c.author}</td>
                          <td>{c.date}</td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setEditingComunicado(c);
                                  setActiveModal("comunicado");
                                }}
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ color: "#dc3545", borderColor: "#f5c2c7" }}
                                onClick={() => handleDeleteComunicado(c.id)}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* =====================================================================
               MÓDULO 4: CRONOGRAMA & EVENTOS
               ===================================================================== */}
          {activeTab === "cronograma" && (
            <section className="admin-pane active" id="pane-cronograma">
              {/* Barra de Ferramentas */}
              <div className="module-toolbar">
                <div className="module-toolbar-left">
                  <div className="admin-search-box">
                    <i className="fas fa-search"></i>
                    <input
                      type="text"
                      id="adminEventSearch"
                      placeholder="Buscar datas, prazos e eventos..."
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="module-toolbar-right">
                  <button
                    type="button"
                    className="btn-admin-add"
                    onClick={() => {
                      setEditingEvent(null);
                      setActiveModal("event");
                    }}
                  >
                    <i className="fas fa-calendar-plus"></i> Adicionar Evento
                  </button>
                </div>
              </div>

              {/* Tabela do Cronograma */}
              <div className="admin-table-card">
                <div className="admin-table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Evento / Prazo</th>
                        <th>Horário & Local</th>
                        <th>Categoria / Tag</th>
                        <th>Destaque Urgente</th>
                        <th style={{ textAlign: "right" }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody id="eventsTableBody">
                      {filteredEvents.map((evt) => (
                        <tr key={evt.id}>
                          <td>
                            <strong>{evt.day} de {evt.month}</strong>
                          </td>
                          <td style={{ maxWidth: "260px" }}>
                            <div style={{ fontWeight: 700, color: "var(--color-dark)", wordBreak: "break-word" }}>{evt.title}</div>
                            {evt.description && (
                              <div style={{ fontSize: "0.78rem", color: "var(--color-muted)", whiteSpace: "pre-line", maxHeight: "48px", overflow: "hidden", textOverflow: "ellipsis", wordBreak: "break-word" }}>
                                {evt.description}
                              </div>
                            )}
                          </td>
                          <td style={{ maxWidth: "200px", overflowWrap: "anywhere", wordBreak: "break-word" }}>
                            {evt.timeLocation?.trim().startsWith("http") ? (
                              <a
                                href={evt.timeLocation.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "var(--enactus-purple)", textDecoration: "underline", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}
                              >
                                <i className="fas fa-video"></i> Link da Reunião <i className="fas fa-external-link-alt" style={{ fontSize: "0.7rem" }}></i>
                              </a>
                            ) : (
                              evt.timeLocation
                            )}
                          </td>
                          <td>
                            <span className="badge badge-general">{evt.tag}</span>
                          </td>
                          <td>
                            {evt.isUrgent ? (
                              <span className="badge badge-urgent"><i className="fas fa-exclamation-triangle"></i> Sim</span>
                            ) : (
                              <span style={{ fontSize: "0.8rem", color: "var(--color-muted)" }}>Normal</span>
                            )}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setEditingEvent(evt);
                                  setActiveModal("event");
                                }}
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ color: "#dc3545", borderColor: "#f5c2c7" }}
                                onClick={() => handleDeleteEvent(evt.id)}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}



          {/* =====================================================================
               MÓDULO 6: MODELOS E DOCUMENTOS OFICIAIS DO REPOSITÓRIO
               ===================================================================== */}
          {activeTab === "modelos" && (
            <section className="admin-pane active" id="pane-modelos">
              <div className="module-toolbar">
                <div className="module-toolbar-left">
                  <div className="admin-search-box">
                    <i className="fas fa-search"></i>
                    <input
                      type="text"
                      placeholder="Buscar modelos e formulários..."
                      value={repoDocSearch}
                      onChange={(e) => setRepoDocSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="module-toolbar-right">
                  <button
                    type="button"
                    className="btn-admin-add"
                    onClick={() => {
                      setEditingRepoDoc(null);
                      setRepoDocUpload({});
                      setRepoDocLink("");
                      setActiveModal("repoDoc");
                    }}
                  >
                    <i className="fas fa-plus-circle"></i> Novo Modelo / Documento
                  </button>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="admin-table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ícone & Título</th>
                        <th>Descrição</th>
                        <th>Metadados / Tamanho</th>
                        <th>Formato</th>
                        <th style={{ textAlign: "right" }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRepoDocs.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <i className={doc.icon} style={{ color: "var(--enactus-purple)", fontSize: "1.2rem" }}></i>
                              <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>{doc.title}</div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: "0.82rem", color: "var(--color-muted)", maxWidth: "380px" }}>
                              {doc.description}
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.8rem", color: "var(--color-dark-subtle)" }}>{doc.meta}</span>
                          </td>
                          <td>
                            <span className="badge badge-general">{doc.fileType}</span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                              {doc.fileUrl && (
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  title="Visualizar PDF"
                                  onClick={() => {
                                    setViewingDoc({
                                      id: doc.id,
                                      name: doc.title,
                                      type: doc.fileType,
                                      date: "Modelo Oficial",
                                      size: doc.meta,
                                      fileUrl: doc.fileUrl,
                                    });
                                    setActiveModal("viewDoc");
                                  }}
                                  style={{ color: "var(--enactus-purple)" }}
                                >
                                  <i className="fas fa-eye"></i>
                                </button>
                              )}
                              {doc.linkUrl && (
                                <a
                                  href={doc.linkUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-outline btn-sm"
                                  title="Acessar Link Externo"
                                  style={{ color: "var(--enactus-purple)" }}
                                >
                                  <i className="fas fa-external-link-alt"></i>
                                </a>
                              )}
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setEditingRepoDoc(doc);
                                  setRepoDocUpload({
                                    fileUrl: doc.fileUrl,
                                    fileName: doc.fileUrl ? `${doc.title}.pdf` : undefined,
                                    fileSize: doc.meta,
                                  });
                                  setRepoDocLink(doc.linkUrl || "");
                                  setActiveModal("repoDoc");
                                }}
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                style={{ color: "#dc3545", borderColor: "#f5c2c7" }}
                                onClick={() => handleDeleteRepoDoc(doc.id)}
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* =====================================================================
               MÓDULO 7: PROCESSO SELETIVO (ETAPAS E ÁREAS)
               ===================================================================== */}
          {activeTab === "processo" && (
            <section className="admin-pane active" id="pane-processo">
              {/* Bloco 1: Etapas do Processo Seletivo */}
              <div style={{ marginBottom: "35px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <div>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.1rem", color: "var(--enactus-purple)", fontWeight: 700 }}>
                      <i className="fas fa-list-ol" style={{ marginRight: "8px" }}></i>
                      Etapas & Cronograma do Processo Seletivo
                    </h3>
                    <p style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                      Passos exibidos na linha do tempo do Processo Seletivo na página inicial.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-admin-add"
                    onClick={() => {
                      setEditingProcessoEtapa(null);
                      setActiveModal("processoEtapa");
                    }}
                  >
                    <i className="fas fa-plus"></i> Nova Etapa
                  </button>
                </div>

                <div className="admin-table-card">
                  <div className="admin-table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th style={{ width: "80px" }}>Número</th>
                          <th>Título da Etapa</th>
                          <th>Descrição & Prazos</th>
                          <th style={{ textAlign: "right" }}>Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {processoEtapas.map((et) => (
                          <tr key={et.id}>
                            <td>
                              <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--enactus-yellow)", background: "var(--enactus-purple)", padding: "4px 10px", borderRadius: "6px" }}>
                                {et.stepNumber}
                              </span>
                            </td>
                            <td>
                              <strong style={{ color: "var(--color-dark)" }}>{et.title}</strong>
                            </td>
                            <td>
                              <span style={{ fontSize: "0.84rem", color: "var(--color-muted)" }}>{et.description}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => {
                                    setEditingProcessoEtapa(et);
                                    setActiveModal("processoEtapa");
                                  }}
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{ color: "#dc3545", borderColor: "#f5c2c7" }}
                                  onClick={() => handleDeleteProcessoEtapa(et.id)}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Bloco 2: Áreas com Vagas */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <div>
                    <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.1rem", color: "var(--enactus-purple)", fontWeight: 700 }}>
                      <i className="fas fa-th-large" style={{ marginRight: "8px" }}></i>
                      Áreas do Time com Vagas Abertas
                    </h3>
                    <p style={{ fontSize: "0.82rem", color: "var(--color-muted)" }}>
                      Departamentos exibidos para os candidatos se inscreverem.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-admin-add"
                    onClick={() => {
                      setEditingProcessoArea(null);
                      setActiveModal("processoArea");
                    }}
                  >
                    <i className="fas fa-plus"></i> Nova Área
                  </button>
                </div>

                <div className="admin-table-card">
                  <div className="admin-table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Ícone & Nome da Área</th>
                          <th>Descrição do Trabalho</th>
                          <th style={{ textAlign: "right" }}>Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {processoAreas.map((ar) => (
                          <tr key={ar.id}>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <i className={ar.icon} style={{ color: "var(--enactus-purple)", fontSize: "1.2rem" }}></i>
                                <strong style={{ color: "var(--color-dark)" }}>{ar.title}</strong>
                              </div>
                            </td>
                            <td>
                              <span style={{ fontSize: "0.84rem", color: "var(--color-muted)" }}>{ar.description}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => {
                                    setEditingProcessoArea(ar);
                                    setActiveModal("processoArea");
                                  }}
                                >
                                  <i className="fas fa-edit"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{ color: "#dc3545", borderColor: "#f5c2c7" }}
                                  onClick={() => handleDeleteProcessoArea(ar.id)}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* =======================================================================
           MODAL: CADASTRAR / EDITAR INTEGRANTE
           ======================================================================= */}
      {activeModal === "member" && (
        <div className="admin-modal-backdrop active show" id="memberModal">
          <div className="admin-modal-window large">
            <div className="admin-modal-header">
              <h3 id="memberModalTitle">
                <i className="fas fa-user-plus"></i> {editingMember ? "Editar Integrante" : "Cadastrar Integrante"}
              </h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingMember(null); }}>
                &times;
              </button>
            </div>
            <form id="memberForm" key={editingMember ? `member-${editingMember.id}` : "member-new"} onSubmit={handleSaveMember}>
              <div className="admin-modal-body">
                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="memberNameInput">Nome Completo *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="memberNameInput"
                      name="name"
                      required
                      defaultValue={editingMember?.name || ""}
                      placeholder="Ex: Lucas Henrique Almeida"
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="memberRoleInput">Cargo / Função *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="memberRoleInput"
                      name="role"
                      required
                      defaultValue={editingMember?.role || ""}
                      placeholder="Ex: Diretor de Finanças & Captação"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="memberDeptInput">Área / Setor *</label>
                  <select
                    className="admin-form-select"
                    id="memberDeptInput"
                    name="department"
                    defaultValue={editingMember?.department || "diretoria"}
                    required
                  >
                    <option value="diretoria">Diretoria</option>
                    <option value="financeiro">Financeiro</option>
                    <option value="marketing">Marketing</option>
                    <option value="projetos">Projetos</option>
                    <option value="rh">Recursos Humanos</option>
                  </select>
                </div>

                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="memberCourseInput">Curso de Graduação</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="memberCourseInput"
                      name="course"
                      defaultValue={editingMember?.course || ""}
                      placeholder="Ex: Psicologia, Administração, Engenharia..."
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="memberSemesterInput">Semestre / Período</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="memberSemesterInput"
                      name="semester"
                      defaultValue={editingMember?.semester || ""}
                      placeholder="Ex: 5º Semestre"
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="memberCollegeEntryDateInput">Data de Entrada na Faculdade</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="memberCollegeEntryDateInput"
                      name="collegeEntryDate"
                      defaultValue={editingMember?.collegeEntryDate || ""}
                      placeholder="Ex: Fev / 2024 ou 2024.1"
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="memberEntryDateInput">Data de Entrada no Time</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="memberEntryDateInput"
                      name="entryDate"
                      defaultValue={editingMember?.entryDate || "Fev / 2026"}
                      placeholder="Ex: Fev / 2026"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="memberLinkedinInput">Link do LinkedIn</label>
                  <input
                    type="url"
                    className="admin-form-input"
                    id="memberLinkedinInput"
                    name="linkedin"
                    defaultValue={editingMember?.linkedin || "https://linkedin.com"}
                    placeholder="https://linkedin.com/in/usuario"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="memberHobbyInput">Hobbies e Interesses</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="memberHobbyInput"
                    name="hobby"
                    defaultValue={editingMember?.hobby || ""}
                    placeholder="Ex: Ciclismo, leitura, tocar violão..."
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="memberCuriosityInput">Curiosidade ou Ponto Forte</label>
                  <textarea
                    className="admin-form-textarea"
                    id="memberCuriosityInput"
                    name="curiosity"
                    rows={2}
                    defaultValue={editingMember?.curiosity || ""}
                    placeholder="Fato marcante sobre a trajetória ou competência diferenciada do membro..."
                  ></textarea>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="memberAvatarStyleInput">Estilo Visual do Avatar (Cor de Fundo)</label>
                  <select
                    className="admin-form-select"
                    id="memberAvatarStyleInput"
                    name="avatarClass"
                    defaultValue={editingMember?.avatarClass || ""}
                  >
                    <option value="">Roxo Oficial Enactus (Padrão)</option>
                    <option value="accent-2">Azul Petróleo Enactus</option>
                    <option value="accent-3">Ocre / Dourado Enactus</option>
                    <option value="accent-4">Verde Sustentabilidade</option>
                  </select>
                </div>

                {/* Bloco de Dados Pessoais / Confidenciais */}
                <div style={{ marginTop: "20px", marginBottom: "16px", padding: "14px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px" }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#dc2626", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <i className="fas fa-user-shield"></i> Dados Pessoais & Documentação Confidencial <i className="fas fa-lock"></i>
                  </div>
                  <div className="form-row-3">
                    <div className="admin-form-group" style={{ marginBottom: "8px" }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberBirthDateInput">
                        Data de Nascimento <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <input
                        type="text"
                        className="admin-form-input"
                        id="memberBirthDateInput"
                        name="birthDate"
                        defaultValue={editingMember?.birthDate || ""}
                        placeholder="DD/MM/AAAA"
                        maxLength={10}
                        onInput={(e) => {
                          const input = e.currentTarget;
                          let v = input.value.replace(/\D/g, "");
                          if (v.length > 8) v = v.slice(0, 8);
                          if (v.length > 4) {
                            v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
                          } else if (v.length > 2) {
                            v = `${v.slice(0, 2)}/${v.slice(2)}`;
                          }
                          input.value = v;
                        }}
                        style={{ borderColor: "#fca5a5", color: "#dc2626", fontWeight: 600 }}
                      />
                    </div>
                    <div className="admin-form-group" style={{ marginBottom: "8px" }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberRgInput">
                        RG <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <input
                        type="text"
                        className="admin-form-input"
                        id="memberRgInput"
                        name="rg"
                        defaultValue={editingMember?.rg || ""}
                        placeholder="00.000.000-0"
                        maxLength={12}
                        onInput={(e) => {
                          const input = e.currentTarget;
                          let v = input.value.replace(/[^0-9Xx]/g, "").toUpperCase();
                          if (v.length > 9) v = v.slice(0, 9);
                          if (v.length > 8) {
                            v = `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5, 8)}-${v.slice(8)}`;
                          } else if (v.length > 5) {
                            v = `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5)}`;
                          } else if (v.length > 2) {
                            v = `${v.slice(0, 2)}.${v.slice(2)}`;
                          }
                          input.value = v;
                        }}
                        style={{ borderColor: "#fca5a5", color: "#dc2626", fontWeight: 600 }}
                      />
                    </div>
                    <div className="admin-form-group" style={{ marginBottom: "8px" }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberCpfInput">
                        CPF <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <input
                        type="text"
                        className="admin-form-input"
                        id="memberCpfInput"
                        name="cpf"
                        defaultValue={editingMember?.cpf || ""}
                        placeholder="000.000.000-00"
                        maxLength={14}
                        onInput={(e) => {
                          const input = e.currentTarget;
                          let v = input.value.replace(/\D/g, "");
                          if (v.length > 11) v = v.slice(0, 11);
                          if (v.length > 9) {
                            v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
                          } else if (v.length > 6) {
                            v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
                          } else if (v.length > 3) {
                            v = `${v.slice(0, 3)}.${v.slice(3)}`;
                          }
                          input.value = v;
                        }}
                        style={{ borderColor: "#fca5a5", color: "#dc2626", fontWeight: 600 }}
                      />
                    </div>
                  </div>

                  <div className="form-row-2" style={{ marginTop: "6px" }}>
                    <div className="admin-form-group" style={{ marginBottom: 0 }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberEmailInput">
                        E-mail <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <input
                        type="email"
                        className="admin-form-input"
                        id="memberEmailInput"
                        name="email"
                        defaultValue={editingMember?.email || ""}
                        placeholder="email@exemplo.com"
                        style={{ borderColor: "#fca5a5", color: "#dc2626", fontWeight: 600 }}
                      />
                    </div>
                    <div className="admin-form-group" style={{ marginBottom: 0 }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberPhoneInput">
                        Telefone / WhatsApp <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <input
                        type="text"
                        className="admin-form-input"
                        id="memberPhoneInput"
                        name="phone"
                        defaultValue={editingMember?.phone || ""}
                        placeholder="(19) 99999-9999"
                        style={{ borderColor: "#fca5a5", color: "#dc2626", fontWeight: 600 }}
                      />
                    </div>
                  </div>
                </div>

                {/* ============================================================== */}
                {/* ABA / SEÇÃO: DADOS SENSÍVEIS (DIVERSIDADE & INCLUSÃO)           */}
                {/* ============================================================== */}
                <div style={{ marginTop: "16px", padding: "16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px" }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#dc2626", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <i className="fas fa-shield-alt"></i> Dados Sensíveis (Diversidade & Inclusão) <i className="fas fa-lock"></i>
                  </div>

                  <div className="form-row-2">
                    <div className="admin-form-group">
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberRacaInput">
                        Raça <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <select
                        className="admin-form-select select-confidential"
                        id="memberRacaInput"
                        name="raca"
                        defaultValue={editingMember?.raca || ""}
                      >
                        <option value="">Selecione...</option>
                        <option value="Branca">Branca</option>
                        <option value="Preta">Preta</option>
                        <option value="Parda">Parda</option>
                        <option value="Amarela">Amarela</option>
                        <option value="Indígena">Indígena</option>
                      </select>
                    </div>

                    <div className="admin-form-group">
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberGeneroInput">
                        Gêneros <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <select
                        className="admin-form-select select-confidential"
                        id="memberGeneroInput"
                        name="genero"
                        defaultValue={editingMember?.genero || ""}
                      >
                        <option value="">Selecione...</option>
                        <option value="Cisgênero">Cisgênero</option>
                        <option value="Transgênero">Transgênero</option>
                        <option value="Não-binário">Não-binário</option>
                        <option value="Agênero">Agênero</option>
                        <option value="Gênero-fluido">Gênero-fluido</option>
                        <option value="Bigênero">Bigênero</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row-2" style={{ marginTop: "8px" }}>
                    <div className="admin-form-group" style={{ marginBottom: 0 }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberOrientacaoInput">
                        Orientação Sexual <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <select
                        className="admin-form-select select-confidential"
                        id="memberOrientacaoInput"
                        name="orientacaoSexual"
                        defaultValue={editingMember?.orientacaoSexual || ""}
                      >
                        <option value="">Selecione...</option>
                        <option value="Heterossexual">Heterossexual</option>
                        <option value="Homossexual">Homossexual</option>
                        <option value="Bissexual">Bissexual</option>
                        <option value="Pansexual">Pansexual</option>
                        <option value="Assexual">Assexual</option>
                      </select>
                    </div>

                    <div className="admin-form-group" style={{ marginBottom: 0 }}>
                      <label className="admin-form-label" style={{ color: "#dc2626", fontWeight: 700 }} htmlFor="memberDeficienciaInput">
                        Tem Deficiência? <i className="fas fa-lock" style={{ marginLeft: "4px", fontSize: "0.85em" }}></i>
                      </label>
                      <select
                        className="admin-form-select select-confidential"
                        id="memberDeficienciaInput"
                        name="deficiencia"
                        defaultValue={editingMember?.deficiencia || ""}
                      >
                        <option value="">Selecione...</option>
                        <option value="Sim">Sim</option>
                        <option value="Não">Não</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingMember(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={isSavingMember}>
                  {isSavingMember ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Salvando...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i> Salvar Integrante
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: CADASTRAR / EDITAR COMUNICADO
           ======================================================================= */}
      {activeModal === "comunicado" && (
        <div className="admin-modal-backdrop active show" id="comunicadoModal">
          <div className="admin-modal-window large">
            <div className="admin-modal-header">
              <h3 id="comunicadoModalTitle">
                <i className="fas fa-bullhorn"></i> {editingComunicado ? "Editar Comunicado" : "Publicar Novo Comunicado"}
              </h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingComunicado(null); }}>
                &times;
              </button>
            </div>
            <form id="comunicadoForm" key={editingComunicado ? `comunicado-${editingComunicado.id}` : "comunicado-new"} onSubmit={handleSaveComunicado}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="comunicadoTitleInput">Título do Comunicado *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="comunicadoTitleInput"
                    name="title"
                    required
                    defaultValue={editingComunicado?.title || ""}
                    placeholder="Ex: Workshop Prático de Gestão de Projetos e ODS"
                  />
                </div>

                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="comunicadoCategoryInput">Categoria *</label>
                    <select
                      className="admin-form-select"
                      id="comunicadoCategoryInput"
                      name="category"
                      defaultValue={editingComunicado?.category || "geral"}
                      required
                    >
                      <option value="cursos">Cursos & Capacitações</option>
                      <option value="eventos">Eventos & Workshops</option>
                      <option value="geral">Geral & Informativos</option>
                      <option value="urgentes">Urgentes & Prazos Críticos</option>
                    </select>
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="comunicadoPriorityInput">Prioridade</label>
                    <select
                      className="admin-form-select"
                      id="comunicadoPriorityInput"
                      name="priority"
                      defaultValue={editingComunicado?.priority || "Normal"}
                    >
                      <option value="Normal">Normal</option>
                      <option value="Média">Média</option>
                      <option value="Alta">Alta</option>
                      <option value="Urgente">Urgente</option>
                    </select>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="comunicadoAuthorInput">Setor Emissor / Autor *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="comunicadoAuthorInput"
                      name="author"
                      required
                      defaultValue={editingComunicado?.author || userName}
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="comunicadoDateInput">Data de Publicação *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="comunicadoDateInput"
                      name="date"
                      required
                      defaultValue={editingComunicado?.date || new Date().toLocaleDateString("pt-BR")}
                      placeholder="DD/MM/AAAA"
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="comunicadoSummaryInput">Resumo Breve (Exibido no Card Inicial) *</label>
                  <textarea
                    className="admin-form-textarea"
                    id="comunicadoSummaryInput"
                    name="summary"
                    rows={2}
                    required
                    defaultValue={editingComunicado?.summary || ""}
                    placeholder="Resumo de até 2 frases explicando o objetivo do aviso..."
                  ></textarea>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="comunicadoContentInput">Conteúdo Completo do Comunicado *</label>
                  <textarea
                    className="admin-form-textarea"
                    id="comunicadoContentInput"
                    name="content"
                    rows={6}
                    required
                    defaultValue={editingComunicado?.content || ""}
                    placeholder="Escreva a descrição detalhada, pautas, links de inscrição, datas e informações completas..."
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingComunicado(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-paper-plane"></i> Salvar & Publicar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: CADASTRAR / EDITAR EVENTO DO CRONOGRAMA
           ======================================================================= */}
      {activeModal === "event" && (
        <div className="admin-modal-backdrop active show" id="eventModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3 id="eventModalTitle">
                <i className="fas fa-calendar-plus"></i> {editingEvent ? "Editar Evento" : "Adicionar Evento ao Cronograma"}
              </h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingEvent(null); }}>
                &times;
              </button>
            </div>
            <form id="eventForm" key={editingEvent ? `event-${editingEvent.id}` : "event-new"} onSubmit={handleSaveEvent}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="eventTitleInput">Título do Evento ou Prazo *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="eventTitleInput"
                    name="title"
                    required
                    defaultValue={editingEvent?.title || ""}
                    placeholder="Ex: Reunião Geral de Alinhamento de Projetos"
                  />
                </div>

                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="eventDayInput">Dia *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="eventDayInput"
                      name="day"
                      required
                      defaultValue={editingEvent?.day || "24"}
                      placeholder="Ex: 24"
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="eventMonthInput">Mês Abreviado *</label>
                    <select
                      className="admin-form-select"
                      id="eventMonthInput"
                      name="month"
                      defaultValue={editingEvent?.month || "Out"}
                      required
                    >
                      {["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="eventTimeLocationInput">Horário e Local / Plataforma *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="eventTimeLocationInput"
                    name="timeLocation"
                    required
                    defaultValue={editingEvent?.timeLocation || ""}
                    placeholder="Ex: 19h30 • Sala Google / Lab de Inovação"
                  />
                </div>

                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="eventTagInput">Tag de Categoria</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      id="eventTagInput"
                      name="tag"
                      defaultValue={editingEvent?.tag || "Capacitação Interna"}
                      placeholder="Ex: Capacitação Interna, Prazo Fatal..."
                    />
                  </div>
                  <div className="admin-form-group" style={{ display: "flex", alignItems: "center", paddingTop: "28px" }}>
                    <label style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", fontSize: "0.84rem", fontWeight: 600 }}>
                      <input type="checkbox" id="eventUrgentInput" name="isUrgent" defaultChecked={editingEvent?.isUrgent || false} />{" "}
                      Marcar como Prazo Crítico / Urgente
                    </label>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="eventDescInput">Descrição Adicional</label>
                  <textarea
                    className="admin-form-textarea"
                    id="eventDescInput"
                    name="description"
                    rows={2}
                    defaultValue={editingEvent?.description || ""}
                    placeholder="Detalhes ou pautas do evento..."
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingEvent(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> Salvar no Cronograma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* =======================================================================
           MODAL: ANEXAR DOCUMENTO À PASTA INDIVIDUAL
           ======================================================================= */}
      {activeModal === "addDoc" && (
        <div className="admin-modal-backdrop active show" id="addDocModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3><i className="fas fa-file-upload"></i> Anexar Documento à Pasta</h3>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => {
                  setActiveModal(null);
                  setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
                }}
              >
                &times;
              </button>
            </div>
            <form id="docForm" onSubmit={handleSaveDoc}>
              <div className="admin-modal-body">
                {/* Upload de Arquivo PDF */}
                <div className="admin-form-group">
                  <label className="admin-form-label">
                    Upload de Arquivo PDF *
                  </label>
                  {newDocData.fileName ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        background: "#f8fafc",
                        border: "1.5px solid #cbd5e1",
                        borderRadius: "var(--radius-sm)",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                        <i className="fas fa-file-pdf" style={{ color: "#e11d48", fontSize: "1.8rem", flexShrink: 0 }}></i>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--color-dark)", wordBreak: "break-all" }}>
                            {newDocData.fileName}
                          </div>
                          <div style={{ fontSize: "0.78rem", color: "#16a34a", display: "flex", alignItems: "center", gap: "4px" }}>
                            <i className="fas fa-check-circle"></i> {newDocData.size} • PDF carregado com sucesso
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewDocData((prev) => ({ ...prev, fileUrl: undefined, fileName: undefined }))}
                        className="btn btn-outline btn-sm"
                        style={{ color: "#dc3545", borderColor: "#fecdd3", flexShrink: 0 }}
                        title="Trocar arquivo"
                      >
                        <i className="fas fa-times"></i> Trocar
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="adminPdfInput"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "20px 14px",
                        border: "2px dashed #cbd5e1",
                        borderRadius: "var(--radius-sm)",
                        background: "#fafafa",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        textAlign: "center",
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "var(--enactus-purple)";
                        e.currentTarget.style.background = "#f5f3ff";
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.background = "#fafafa";
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.background = "#fafafa";
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
                            showToast("Por favor, selecione um arquivo em formato PDF (.pdf).", "warning");
                            return;
                          }
                          const formattedSize =
                            file.size > 1024 * 1024
                              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${Math.round(file.size / 1024)} KB`;
                          const reader = new FileReader();
                          reader.onload = () => {
                            setNewDocData((prev) => ({
                              ...prev,
                              name: prev.name.trim() ? prev.name : file.name,
                              size: formattedSize,
                              fileUrl: reader.result as string,
                              fileName: file.name,
                            }));
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    >
                      <input
                        type="file"
                        id="adminPdfInput"
                        accept=".pdf,application/pdf"
                        style={{ display: "none" }}
                        onChange={handlePdfUpload}
                      />
                      <i className="fas fa-file-pdf" style={{ fontSize: "2rem", color: "#e11d48", marginBottom: "8px" }}></i>
                      <span style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--color-dark)" }}>
                        Clique para anexar arquivo PDF
                      </span>
                      <span style={{ fontSize: "0.76rem", color: "var(--color-muted)", marginTop: "4px" }}>
                        Formatos aceitos: <strong>.pdf</strong> (arraste ou selecione)
                      </span>
                    </label>
                  )}
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="docNameInput">Nome do Arquivo / Título *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="docNameInput"
                    required
                    value={newDocData.name}
                    onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                    placeholder="Ex: Termo_LGPD_Assinado.pdf"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="docTypeInput">Tipo do Documento *</label>
                  <select
                    className="admin-form-select"
                    id="docTypeInput"
                    value={newDocData.type}
                    onChange={(e) => setNewDocData({ ...newDocData, type: e.target.value })}
                    required
                  >
                    <option value="Termo LGPD">Termo LGPD</option>
                    <option value="Termo Consentimento de Imagem">Termo Consentimento de Imagem</option>
                    <option value="Certificado">Certificado</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setActiveModal(null);
                    setNewDocData({ name: "", type: "Termo LGPD", size: "280 KB" });
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-check"></i> Anexar à Pasta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: VISUALIZAR DOCUMENTO NA PRÓPRIA PÁGINA
           ======================================================================= */}
      {activeModal === "viewDoc" && viewingDoc && (
        <div className="admin-modal-backdrop active show" id="viewDocModal">
          <div className="admin-modal-window large" style={{ maxWidth: "900px", width: "95%" }}>
            <div className="admin-modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <i className="fas fa-file-pdf" style={{ color: "#e11d48", fontSize: "1.3rem" }}></i>
                <div>
                  <h3 style={{ fontSize: "1.1rem", margin: 0 }}>
                    {viewingDoc.name}
                  </h3>
                  <div style={{ fontSize: "0.78rem", color: "var(--color-muted)", marginTop: "2px" }}>
                    {viewingDoc.type} • {viewingDoc.date} • {viewingDoc.size}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => {
                  setActiveModal(null);
                  setViewingDoc(null);
                }}
              >
                &times;
              </button>
            </div>
            <div className="admin-modal-body" style={{ padding: "16px" }}>
              {viewingDoc.fileUrl ? (
                <div
                  style={{
                    width: "100%",
                    height: "72vh",
                    minHeight: "500px",
                    borderRadius: "var(--radius-sm)",
                    overflow: "hidden",
                    border: "1px solid var(--color-border)",
                    background: "#525659",
                  }}
                >
                  <iframe
                    src={viewingDoc.fileUrl}
                    title={viewingDoc.name}
                    style={{ width: "100%", height: "100%", border: "none" }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    padding: "45px 20px",
                    textAlign: "center",
                    background: "#f8fafc",
                    borderRadius: "var(--radius-sm)",
                    border: "1px dashed var(--color-border)",
                  }}
                >
                  <i
                    className="fas fa-file-alt"
                    style={{ fontSize: "3.5rem", color: "var(--enactus-purple)", marginBottom: "16px" }}
                  ></i>
                  <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--color-dark)", marginBottom: "8px" }}>
                    {viewingDoc.name}
                  </h3>
                  <p style={{ color: "var(--color-muted)", fontSize: "0.9rem", maxWidth: "480px", margin: "0 auto 20px" }}>
                    Este documento está registrado no sistema como <strong>{viewingDoc.type}</strong> ({viewingDoc.size}) datado de {viewingDoc.date}.
                  </p>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      background: "#ffffff",
                      padding: "10px 18px",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      fontSize: "0.85rem",
                      color: "var(--color-dark-subtle)",
                    }}
                  >
                    <i className="fas fa-info-circle" style={{ color: "var(--enactus-purple)" }}></i>
                    <span>Para visualizar o arquivo PDF embutido nesta tela, anexe um arquivo PDF na pasta.</span>
                  </div>
                </div>
              )}
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setActiveModal(null);
                  setViewingDoc(null);
                }}
              >
                Fechar
              </button>
              {viewingDoc.fileUrl && (
                <>
                  <a
                    href={viewingDoc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                  >
                    <i className="fas fa-external-link-alt"></i> Abrir em Nova Aba
                  </a>
                  <a
                    href={viewingDoc.fileUrl}
                    download={viewingDoc.name.toLowerCase().endsWith(".pdf") ? viewingDoc.name : `${viewingDoc.name}.pdf`}
                    className="btn btn-primary btn-sm"
                    style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                  >
                    <i className="fas fa-download"></i> Baixar Arquivo
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: REGISTRAR FEEDBACK 1:1
           ======================================================================= */}
      {activeModal === "addFeedback" && (
        <div className="admin-modal-backdrop active show" id="addFeedbackModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3><i className="fas fa-comment-medical"></i> Registrar Feedback 1:1</h3>
              <button type="button" className="btn-close-modal" onClick={() => setActiveModal(null)}>
                &times;
              </button>
            </div>
            <form id="feedbackForm" onSubmit={handleSaveFeedback}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="fbAuthorInput">Avaliador / Líder Conduzindo *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="fbAuthorInput"
                    required
                    value={newFeedbackData.author}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, author: e.target.value })}
                    placeholder="Ex: Camilly Meira (Diretoria de RH)"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="fbTextInput">Parecer do Encontro & Metas de Desenvolvimento *</label>
                  <textarea
                    className="admin-form-textarea"
                    id="fbTextInput"
                    rows={5}
                    required
                    value={newFeedbackData.text}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, text: e.target.value })}
                    placeholder="Registre os pontos fortes identificados, acordos de entrega e próximos passos do plano de desenvolvimento..."
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveModal(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> Salvar no Dossiê
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: ATUALIZAR FREQUÊNCIA / ASSIDUIDADE
           ======================================================================= */}
      {activeModal === "attendance" && (
        <div className="admin-modal-backdrop active show" id="attendanceModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3><i className="fas fa-calendar-check"></i> Atualizar Assiduidade Semestral</h3>
              <button type="button" className="btn-close-modal" onClick={() => setActiveModal(null)}>
                &times;
              </button>
            </div>
            <form id="attendanceForm" onSubmit={handleSaveAttendance}>
              <div className="admin-modal-body">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "1rem", alignItems: "flex-end" }}>
                  <div className="admin-form-group" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <label
                      className="admin-form-label"
                      htmlFor="attPresentInput"
                      style={{ minHeight: "44px", display: "flex", alignItems: "flex-end", marginBottom: "6px", lineHeight: "1.25" }}
                    >
                      Presenças Confirmadas *
                    </label>
                    <input
                      type="number"
                      className="admin-form-input"
                      id="attPresentInput"
                      min={0}
                      required
                      style={{ height: "42px" }}
                      value={attendanceData.present}
                      onChange={(e) => setAttendanceData({ ...attendanceData, present: Number(e.target.value) })}
                    />
                  </div>
                  <div className="admin-form-group" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <label
                      className="admin-form-label"
                      htmlFor="attTotalInput"
                      style={{ minHeight: "44px", display: "flex", alignItems: "flex-end", marginBottom: "6px", lineHeight: "1.25" }}
                    >
                      Total de Reuniões Convocadas *
                    </label>
                    <input
                      type="number"
                      className="admin-form-input"
                      id="attTotalInput"
                      min={1}
                      required
                      style={{ height: "42px" }}
                      value={attendanceData.total}
                      onChange={(e) => setAttendanceData({ ...attendanceData, total: Number(e.target.value) })}
                    />
                  </div>
                  <div className="admin-form-group" style={{ marginBottom: "16px", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                    <label
                      className="admin-form-label"
                      htmlFor="attCoursesInput"
                      style={{ minHeight: "44px", display: "flex", alignItems: "flex-end", marginBottom: "6px", lineHeight: "1.25" }}
                    >
                      Cursos Realizados *
                    </label>
                    <input
                      type="number"
                      className="admin-form-input"
                      id="attCoursesInput"
                      min={0}
                      required
                      style={{ height: "42px" }}
                      value={attendanceData.courses}
                      onChange={(e) => setAttendanceData({ ...attendanceData, courses: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="attNotesInput">Parecer / Observações do RH</label>
                  <textarea
                    className="admin-form-textarea"
                    id="attNotesInput"
                    rows={3}
                    value={attendanceData.notes}
                    onChange={(e) => setAttendanceData({ ...attendanceData, notes: e.target.value })}
                    placeholder="Ex: Frequência regular, justificativas aceitas em conformidade com o regimento."
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveModal(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-check"></i> Atualizar Frequência
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: EDITAR DOCUMENTO DO DOSSIÊ
           ======================================================================= */}
      {activeModal === "editDoc" && (
        <div className="admin-modal-backdrop active show" id="editDocModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3><i className="fas fa-edit"></i> Editar Documento do Dossiê</h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingDoc(null); }}>
                &times;
              </button>
            </div>
            <form id="editDocForm" onSubmit={handleSaveEditedDoc}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="editDocNameInput">Nome / Identificação do Arquivo *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="editDocNameInput"
                    required
                    value={newDocData.name}
                    onChange={(e) => setNewDocData({ ...newDocData, name: e.target.value })}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="editDocTypeInput">Categoria Documental *</label>
                  <select
                    className="admin-form-select"
                    id="editDocTypeInput"
                    value={newDocData.type}
                    onChange={(e) => setNewDocData({ ...newDocData, type: e.target.value })}
                  >
                    <option value="Termo LGPD">Termo LGPD</option>
                    <option value="Termo Consentimento de Imagem">Termo Consentimento de Imagem</option>
                    <option value="Certificado">Certificado</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingDoc(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: EDITAR FEEDBACK 1:1
           ======================================================================= */}
      {activeModal === "editFeedback" && (
        <div className="admin-modal-backdrop active show" id="editFeedbackModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3><i className="fas fa-edit"></i> Editar Feedback 1:1</h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingFeedback(null); }}>
                &times;
              </button>
            </div>
            <form id="editFeedbackForm" onSubmit={handleSaveEditedFeedback}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="editFbAuthorInput">Liderança Avaliadora / Responsável *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    id="editFbAuthorInput"
                    required
                    value={newFeedbackData.author}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, author: e.target.value })}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="editFbTextInput">Parecer do Encontro & Metas de Desenvolvimento *</label>
                  <textarea
                    className="admin-form-textarea"
                    id="editFbTextInput"
                    rows={5}
                    required
                    value={newFeedbackData.text}
                    onChange={(e) => setNewFeedbackData({ ...newFeedbackData, text: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingFeedback(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> Atualizar Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: MODELO OFICIAL / REPOSITÓRIO
           ======================================================================= */}
      {activeModal === "repoDoc" && (
        <div className="admin-modal-backdrop active show" id="repoDocModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3>
                <i className="fas fa-folder-open"></i> {editingRepoDoc ? "Editar Modelo / Documento" : "Novo Modelo / Documento"}
              </h3>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => {
                  setActiveModal(null);
                  setEditingRepoDoc(null);
                  setRepoDocUpload({});
                  setRepoDocLink("");
                }}
              >
                &times;
              </button>
            </div>
            <form id="repoDocForm" key={editingRepoDoc ? `repo-${editingRepoDoc.id}` : "repo-new"} onSubmit={handleSaveRepoDoc}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="repoDocTitleInput">Título do Modelo / Documento *</label>
                  <input
                    type="text"
                    name="title"
                    className="admin-form-input"
                    id="repoDocTitleInput"
                    required
                    defaultValue={editingRepoDoc?.title || repoDocUpload.fileName?.replace(/\.pdf$/i, "") || ""}
                    placeholder="Ex: Termo de Adesão ao Voluntariado Enactus"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="repoDocDescInput">Descrição / Finalidade do Documento *</label>
                  <textarea
                    name="description"
                    className="admin-form-textarea"
                    id="repoDocDescInput"
                    rows={3}
                    required
                    defaultValue={editingRepoDoc?.description || ""}
                    placeholder="Ex: Documento formal para oficializar a entrada de novos integrantes no time..."
                  ></textarea>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="repoDocTypeInput">Formato do Arquivo</label>
                  <input
                    type="text"
                    name="fileType"
                    className="admin-form-input"
                    id="repoDocTypeInput"
                    defaultValue={editingRepoDoc?.fileType || (repoDocUpload.fileUrl ? "PDF" : (repoDocLink ? "Link" : "PDF"))}
                    placeholder="Ex: PDF, DOCX, XLSX, Formulário, Link"
                  />
                </div>

                {/* Upload de Arquivo PDF */}
                <div className="admin-form-group">
                  <label className="admin-form-label">
                    Upload de Arquivo PDF
                  </label>
                  {repoDocUpload.fileName || repoDocUpload.fileUrl ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        background: "#f8fafc",
                        border: "1.5px solid #cbd5e1",
                        borderRadius: "var(--radius-sm)",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                        <i className="fas fa-file-pdf" style={{ color: "#e11d48", fontSize: "1.8rem", flexShrink: 0 }}></i>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--color-dark)", wordBreak: "break-all" }}>
                            {repoDocUpload.fileName || "Arquivo PDF anexado"}
                          </div>
                          <div style={{ fontSize: "0.78rem", color: "#16a34a", display: "flex", alignItems: "center", gap: "4px" }}>
                            <i className="fas fa-check-circle"></i> {repoDocUpload.fileSize || "Pronto"} • PDF carregado com sucesso
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRepoDocUpload({})}
                        className="btn btn-outline btn-sm"
                        style={{ color: "#dc3545", borderColor: "#fecdd3", flexShrink: 0 }}
                        title="Remover / trocar arquivo"
                      >
                        <i className="fas fa-times"></i> Trocar
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="repoPdfInput"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "20px 14px",
                        border: "2px dashed #cbd5e1",
                        borderRadius: "var(--radius-sm)",
                        background: "#fafafa",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        textAlign: "center",
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "var(--enactus-purple)";
                        e.currentTarget.style.background = "#f5f3ff";
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.background = "#fafafa";
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = "#cbd5e1";
                        e.currentTarget.style.background = "#fafafa";
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
                            showToast("Por favor, selecione um arquivo em formato PDF (.pdf).", "warning");
                            return;
                          }
                          const formattedSize =
                            file.size > 1024 * 1024
                              ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                              : `${Math.round(file.size / 1024)} KB`;
                          const reader = new FileReader();
                          reader.onload = () => {
                            setRepoDocUpload({
                              fileUrl: reader.result as string,
                              fileName: file.name,
                              fileSize: formattedSize,
                            });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    >
                      <input
                        type="file"
                        id="repoPdfInput"
                        accept=".pdf,application/pdf"
                        style={{ display: "none" }}
                        onChange={handleRepoPdfUpload}
                      />
                      <i className="fas fa-file-pdf" style={{ fontSize: "2rem", color: "#e11d48", marginBottom: "8px" }}></i>
                      <span style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--color-dark)" }}>
                        Clique para anexar arquivo PDF
                      </span>
                      <span style={{ fontSize: "0.76rem", color: "var(--color-muted)", marginTop: "4px" }}>
                        Formatos aceitos: <strong>.pdf</strong> (arraste ou selecione)
                      </span>
                    </label>
                  )}
                </div>

                {/* Inserção de Link Externo */}
                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="repoDocLinkInput">
                    Link de Acesso (Google Drive, Docs, Formulário, Notion, etc.)
                  </label>
                  <input
                    type="url"
                    name="linkUrl"
                    className="admin-form-input"
                    id="repoDocLinkInput"
                    value={repoDocLink}
                    onChange={(e) => setRepoDocLink(e.target.value)}
                    placeholder="Ex: https://docs.google.com/forms/... ou https://onedrive.live.com/..."
                  />
                  <div className="admin-form-help">
                    Permite aos integrantes acessar formulários interativos, pastas compartilhadas ou páginas externas diretamente.
                  </div>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setActiveModal(null);
                    setEditingRepoDoc(null);
                    setRepoDocUpload({});
                    setRepoDocLink("");
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> {editingRepoDoc ? "Salvar Alterações" : "Cadastrar Modelo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: ETAPA DO PROCESSO SELETIVO
           ======================================================================= */}
      {activeModal === "processoEtapa" && (
        <div className="admin-modal-backdrop active show" id="processoEtapaModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3>
                <i className="fas fa-user-plus"></i> {editingProcessoEtapa ? "Editar Etapa Seletiva" : "Nova Etapa do Processo"}
              </h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingProcessoEtapa(null); }}>
                &times;
              </button>
            </div>
            <form id="processoEtapaForm" key={editingProcessoEtapa ? `etapa-${editingProcessoEtapa.id}` : "etapa-new"} onSubmit={handleSaveProcessoEtapa}>
              <div className="admin-modal-body">
                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="etapaNumberInput">Identificador da Etapa *</label>
                    <input
                      type="text"
                      name="stepNumber"
                      className="admin-form-input"
                      id="etapaNumberInput"
                      required
                      defaultValue={editingProcessoEtapa?.stepNumber || `0${processoEtapas.length + 1}`}
                      placeholder="Ex: 01, 02, 03..."
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="etapaOrderInput">Ordem de Exibição *</label>
                    <input
                      type="number"
                      name="order"
                      className="admin-form-input"
                      id="etapaOrderInput"
                      min={1}
                      required
                      defaultValue={editingProcessoEtapa?.order ?? (processoEtapas.length + 1)}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="etapaTitleInput">Nome da Etapa *</label>
                  <input
                    type="text"
                    name="title"
                    className="admin-form-input"
                    id="etapaTitleInput"
                    required
                    defaultValue={editingProcessoEtapa?.title || ""}
                    placeholder="Ex: Inscrições e Triagem Inicial de Candidatos"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="etapaDescInput">Orientações & Detalhes da Etapa *</label>
                  <textarea
                    name="description"
                    className="admin-form-textarea"
                    id="etapaDescInput"
                    rows={4}
                    required
                    defaultValue={editingProcessoEtapa?.description || ""}
                    placeholder="Descreva o que acontece nesta etapa, critérios e prazos esperados..."
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingProcessoEtapa(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> {editingProcessoEtapa ? "Atualizar Etapa" : "Adicionar Etapa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =======================================================================
           MODAL: ÁREA COM VAGAS (PROCESSO SELETIVO)
           ======================================================================= */}
      {activeModal === "processoArea" && (
        <div className="admin-modal-backdrop active show" id="processoAreaModal">
          <div className="admin-modal-window">
            <div className="admin-modal-header">
              <h3>
                <i className="fas fa-briefcase"></i> {editingProcessoArea ? "Editar Área com Vagas" : "Nova Área com Vagas"}
              </h3>
              <button type="button" className="btn-close-modal" onClick={() => { setActiveModal(null); setEditingProcessoArea(null); }}>
                &times;
              </button>
            </div>
            <form id="processoAreaForm" key={editingProcessoArea ? `area-${editingProcessoArea.id}` : "area-new"} onSubmit={handleSaveProcessoArea}>
              <div className="admin-modal-body">
                <div className="form-row-2">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="areaTitleInput">Nome da Área / Diretoria *</label>
                    <input
                      type="text"
                      name="title"
                      className="admin-form-input"
                      id="areaTitleInput"
                      required
                      defaultValue={editingProcessoArea?.title || ""}
                      placeholder="Ex: Gestão de Pessoas (RH)"
                    />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="areaOrderInput">Ordem de Exibição *</label>
                    <input
                      type="number"
                      name="order"
                      className="admin-form-input"
                      id="areaOrderInput"
                      min={1}
                      required
                      defaultValue={editingProcessoArea?.order ?? (processoAreas.length + 1)}
                    />
                  </div>
                </div>



                <div className="admin-form-group">
                  <label className="admin-form-label" htmlFor="areaDescInput">Atividades & Perfil Desejado *</label>
                  <textarea
                    name="description"
                    className="admin-form-textarea"
                    id="areaDescInput"
                    rows={4}
                    required
                    defaultValue={editingProcessoArea?.description || ""}
                    placeholder="Descreva as responsabilidades da área e as competências que buscamos..."
                  ></textarea>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setActiveModal(null); setEditingProcessoArea(null); }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <i className="fas fa-save"></i> {editingProcessoArea ? "Atualizar Área" : "Adicionar Área"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notice */}
      <div id="adminToastNotice" className={`toast-notice ${toastMsg ? "show" : ""}`}>
        {toastMsg?.text}
      </div>
    </div>
  );
}
