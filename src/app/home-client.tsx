"use client";
import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Users, Megaphone } from "lucide-react";
import { PortalHeader } from "@/components/portal-header";
import { useDialogAccessibility } from "@/lib/use-dialog-accessibility";
import { clearPrivateBrowserCache } from "@/lib/clear-private-cache";
import { logoutAction } from "@/app/actions/auth";
import type { Comunicado } from "@/lib/types";
import type { PublicPortalData } from "@/lib/public-portal";

interface HomeClientProps { authenticated: boolean; initialDbData: PublicPortalData | null; }
export function HomeClient({ authenticated, initialDbData }: HomeClientProps) {
  const members = initialDbData?.members ?? [];
  const comunicados = initialDbData?.comunicados ?? [];
  const events = initialDbData?.events ?? [];
  const processoEtapas = initialDbData?.processoEtapas ?? [];
  const processoAreas = initialDbData?.processoAreas ?? [];
  const [isAuthenticated, setIsAuthenticated] = useState(authenticated);
  const [activeSection, setActiveSection] = useState("inicio");
  const [comFilter, setComFilter] = useState("todos");
  const [comSearch, setComSearch] = useState("");
  const [activeModal, setActiveModal] = useState<"viewComunicado" | null>(null);
  const [selectedComunicado, setSelectedComunicado] = useState<Comunicado | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (message: string) => { setToastMsg(message); setTimeout(() => setToastMsg(null), 3000); };
  useDialogAccessibility(activeModal, () => setActiveModal(null));
  useEffect(() => { setIsAuthenticated(authenticated); }, [authenticated]);
  useEffect(() => {
    clearPrivateBrowserCache();
    const handleScroll = () => {
      for (const id of ["inicio", "time", "comunicados", "calendario", "processo-seletivo"]) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= window.scrollY + 200 && el.offsetTop + el.offsetHeight > window.scrollY + 200) setActiveSection(id);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const handleLogout = async () => {
    await logoutAction();
    clearPrivateBrowserCache();
    for (const key of ["rh_auth", "rh_user_name", "rh_user_email", "rh_user_role"]) sessionStorage.removeItem(key);
    setIsAuthenticated(false);
  };
  // Filtered comunicados
  const filteredComunicados = useMemo(() => {
    return comunicados.filter((item) => {
      const cat = item.category as string;
      const matchesFilter =
        comFilter === "todos" ||
        cat === comFilter ||
        (comFilter === "urgentes" && cat === "urgente") ||
        (comFilter === "eventos" && cat === "evento") ||
        (comFilter === "cursos" && (cat === "curso" || cat === "treinamento" || cat === "processo"));
      const matchesSearch =
        !comSearch ||
        item.title.toLowerCase().includes(comSearch.toLowerCase()) ||
        item.summary.toLowerCase().includes(comSearch.toLowerCase()) ||
        item.author.toLowerCase().includes(comSearch.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [comunicados, comFilter, comSearch]);

  const getCategoryBadgeClass = (cat: string) => {
    switch (cat) {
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

  const handleOpenComunicado = (item: Comunicado) => {
    setSelectedComunicado(item);
    setActiveModal("viewComunicado");
  };

  return (
    <>
      {/* =======================================================================
           NAVBAR PRINCIPAL
           ======================================================================= */}
      <PortalHeader activeSection={activeSection} authenticated={isAuthenticated} onLogout={handleLogout} />
      <main id="conteudo" tabIndex={-1}>
      <section className="portal-hero" id="inicio">
        <div className="container">
          <div className="portal-hero-topline"><span>Enactus UniMetrocamp Wyden</span><span>Portal de pessoas</span></div>
          <div className="portal-hero-grid">
            <div className="portal-hero-copy">
              <p className="portal-eyebrow"><span /> Gente que faz acontecer</p>
              <h1>O nosso time.<br />Tudo mais <span>perto.</span></h1>
              <p>Um lugar para acompanhar as novidades, conhecer as pessoas e fazer parte do dia a dia da Enactus.</p>
              <div className="portal-hero-actions">
                <a href="#comunicados" className="btn portal-primary">Ver comunicados <ArrowRight size={18} /></a>
                <a href="#time" className="portal-text-link">Conheça o time <ArrowUpRight size={17} /></a>
              </div>
            </div>
            <figure className="portal-hero-image">
              <img src="/login-showcase.jpg" alt="Enactus UniMetrocamp Wyden: identidade do time e horta do projeto" width={1080} height={1080} fetchPriority="high" />
            </figure>
          </div>
            <nav className="portal-quicklinks" aria-label="Acesso rápido">
              <a href="#comunicados"><Megaphone size={21} strokeWidth={1.5} /><div><strong>Fique por dentro</strong><span>Comunicados e novidades do time</span></div><ArrowUpRight size={18} /></a>
              <a href="#calendario"><CalendarDays size={21} strokeWidth={1.5} /><div><strong>Organize sua semana</strong><span>Encontros, atividades e prazos</span></div><ArrowUpRight size={18} /></a>
              <a href="#processo-seletivo"><Users size={21} strokeWidth={1.5} /><div><strong>Construa com a gente</strong><span>Conheça o processo seletivo</span></div><ArrowUpRight size={18} /></a>
            </nav>
          <div className="portal-hero-bottom"><span>Recursos humanos · Feito para o nosso time</span><a href="#comunicados">Explore o portal <ArrowRight size={15} /></a></div>
        </div>
      </section>

      <section className="section" id="time" aria-labelledby="public-team-title">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">Quem faz acontecer</div>
              <h2 className="section-title" id="public-team-title">Nosso time</h2>
              <p className="section-desc">Conheça as pessoas que constroem a Enactus com a gente.</p>
            </div>
          </div>
          {members.length ? (
            <ul className="public-team-grid">
              {members.map(member => (
                <li key={member.id} className="public-team-card">
                  <span className="public-team-avatar" aria-hidden="true">
                    {member.name.trim().split(/\s+/).filter(Boolean).filter((_, index, parts) => index === 0 || index === parts.length - 1).map(part => part[0]).join("").toUpperCase()}
                  </span>
                  <div>
                    <h3>{member.name}</h3>
                    <p>{member.role}</p>
                    <span className="public-team-department">{member.departmentName}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="section-desc">Em breve, conheça os integrantes do nosso time por aqui.</p>}
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: COMUNICADOS DO RH
           ======================================================================= */}
      <section className="section" id="comunicados">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">01 / Acontece no time</div>
              <h2 className="section-title">No nosso mural</h2>
              <p className="section-desc">
                Novidades, orientações e lembretes para acompanhar a rotina do time.
              </p>
            </div>
            {isAuthenticated && (
              <div>
                <Link
                  href="/admin?tab=comunicados"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-edit"></i> Gerenciar Comunicados
                </Link>
              </div>
            )}
          </div>

          {/* Barra de Filtros e Busca */}
          <div className="filter-bar">
            <div className="filter-pills">
              {["todos", "cursos", "eventos", "geral", "urgentes"].map((f) => (
                <button
                  key={f}
                  className={`filter-btn comunicado-filter-btn ${comFilter === f ? "active" : ""}`}
                  aria-pressed={comFilter === f}
                  onClick={() => setComFilter(f)}
                >
                  {f === "todos" ? "Todos" : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="search-input-wrapper">
              <i className="fas fa-search search-icon"></i>
              <input
                type="text"
                id="comunicadosSearch"
                aria-label="Buscar comunicados"
                value={comSearch}
                onChange={(e) => setComSearch(e.target.value)}
                placeholder="Buscar no mural"
              />
            </div>
          </div>

          <div className="results-bar" role="status"><span>{filteredComunicados.length} comunicado{filteredComunicados.length !== 1 ? "s" : ""}</span>{(comSearch || comFilter !== "todos") && <button onClick={() => { setComSearch(""); setComFilter("todos"); }}>Limpar filtros</button>}</div>
          {/* Grid de Comunicados Dinâmico */}
          <div className="comunicados-grid" id="comunicadosGrid">
            {filteredComunicados.length === 0 ? (
              <div
                style={{
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  padding: "45px 20px",
                  background: "#fff",
                  borderRadius: "var(--radius-md)",
                  border: "1px dashed var(--color-border)",
                }}
              >
                <i className="fas fa-bell-slash" style={{ fontSize: "2.2rem", color: "var(--color-muted)", marginBottom: "12px", display: "block" }}></i>
                <h4 style={{ color: "var(--color-dark)", marginBottom: "6px", fontSize: "1.15rem" }}>
                  Nenhum comunicado encontrado
                </h4>
                <p style={{ color: "var(--color-muted)", fontSize: "0.9rem" }}>
                  {comunicados.length === 0 ? "Os próximos avisos do time aparecerão aqui." : "Tente outra palavra ou limpe os filtros para ver todos os comunicados."}
                </p>
              </div>
            ) : (
              filteredComunicados.map((item) => {
                const badgeClass = getCategoryBadgeClass(item.category);
                const isUrgent = item.category === "urgentes" || item.priority === "Urgente";

                return (
                  <article key={item.id} className={`comunicado-card ${isUrgent ? "urgent" : ""}`}>
                    <div>
                      <div className="card-meta">
                        <span className={`badge ${badgeClass}`}>{item.categoryName}</span>
                        <span className="card-date">
                          <i className="far fa-calendar-alt"></i> {item.date}
                        </span>
                      </div>
                      <h3 className="card-title">{item.title}</h3>
                      <p className="card-summary">{item.summary}</p>
                    </div>
                    <div className="card-footer">
                      <div className="card-author">
                        <div className="card-author-avatar">{item.authorAvatar || "RH"}</div>
                        <span>{item.author}</span>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {isAuthenticated && (
                          <Link
                            href="/admin?tab=comunicados"
                            className="btn btn-outline btn-sm"
                            title="Editar no Painel"
                            style={{ padding: "6px 10px" }}
                          >
                            <i className="fas fa-edit"></i>
                          </Link>
                        )}
                        <button className="btn btn-outline btn-sm" onClick={() => handleOpenComunicado(item)}>
                          Ler comunicado <i className="fas fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: CALENDÁRIO & PRAZOS DO RH
           ======================================================================= */}
      <section className="section" id="calendario">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">02 / Na agenda</div>
              <h2 className="section-title">Encontros e próximos passos</h2>
            </div>
            {isAuthenticated && (
              <div>
                <Link
                  href="/admin?tab=cronograma"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-calendar-plus"></i> Gerenciar Cronograma
                </Link>
              </div>
            )}
          </div>

          <div className="events-timeline" id="eventsTimeline">
            {events.length === 0 && <p className="portal-empty">Nenhum evento publicado por enquanto. Os próximos encontros aparecerão aqui.</p>}
            {events.map((evt) => (
              <div key={evt.id} className="event-card">
                <div className="event-date-badge">
                  <span className="month">{evt.month}</span>
                  <span className="day">{evt.day}</span>
                </div>
                <div className="event-info">
                  <h4>{evt.title}</h4>
                  
                  {evt.timeLocation && (() => {
                    const trimmed = (evt.timeLocation || "").trim();
                    const urlMatch = trimmed.match(/(https?:\/\/[^\s]+)/);
                    if (urlMatch) {
                      const url = urlMatch[0];
                      const prefix = trimmed.replace(url, "").replace(/•\s*$/, "").trim();
                      const isMeeting = url.includes("teams") || url.includes("meet") || url.includes("zoom");
                      return (
                        <div className="event-location">
                          <i className={isMeeting ? "fas fa-video" : "far fa-clock"}></i>
                          <span className="event-location-text">
                            {prefix && <span>{prefix} • </span>}
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="event-link"
                              title={url}
                            >
                              {isMeeting ? "Acessar Reunião Online" : "Acessar Link"}{" "}
                              <i className="fas fa-external-link-alt" style={{ fontSize: "0.72rem", marginLeft: "2px" }}></i>
                            </a>
                          </span>
                        </div>
                      );
                    }
                    return (
                      <div className="event-location">
                        <i className="far fa-clock"></i>
                        <span className="event-location-text">{trimmed}</span>
                      </div>
                    );
                  })()}

                  {evt.description && (
                    <div className="event-desc">
                      {evt.description}
                    </div>
                  )}

                  <span
                    className="event-tag"
                    style={
                      evt.isUrgent
                        ? { color: "var(--status-urgent)", backgroundColor: "var(--status-urgent-bg)" }
                        : {}
                    }
                  >
                    {evt.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================================
           SEÇÃO: PROCESSO SELETIVO
           ======================================================================= */}
      <section className="section section-light" id="processo-seletivo">
        <div className="container">
          <div className="section-header">
            <div className="section-header-left">
              <div className="section-eyebrow">03 / Novas conexões</div>
              <h2 className="section-title">Seu próximo passo pode ser aqui.</h2>
              <p className="section-desc">
                Conheça as áreas e as etapas para fazer parte da Enactus UniMetrocamp.
              </p>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              {isAuthenticated && (
                <Link
                  href="/admin?tab=processo"
                  className="btn btn-outline"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <i className="fas fa-edit"></i> Gerenciar Etapas e Vagas
                </Link>
              )}
              <a className="btn btn-primary" href="https://www.instagram.com/enactusunimetrocampwyden" target="_blank" rel="noopener noreferrer">Saiba como participar <ArrowUpRight size={17} /></a>
            </div>
          </div>

          {processoEtapas.length === 0 && <p className="portal-empty">As etapas do próximo processo seletivo serão publicadas aqui. Acompanhe também o perfil do time.</p>}
          {/* Card Destaque do Processo Seletivo com Etapas */}
          <div
            hidden={processoEtapas.length === 0}
            style={{
              background: "var(--enactus-purple-dark)",
              borderRadius: "var(--radius-lg)",
              padding: "35px",
              color: "#fff",
              marginBottom: "35px",
              boxShadow: "var(--shadow-md)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                gap: "20px",
                position: "relative",
                zIndex: 2,
              }}
            >
              {processoEtapas.map((etapa) => (
                <div
                  key={etapa.id}
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: "var(--radius-md)",
                    padding: "20px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-heading)",
                      fontSize: "1.6rem",
                      fontWeight: 800,
                      color: "var(--enactus-yellow)",
                      marginBottom: "4px",
                    }}
                  >
                    {etapa.stepNumber}
                  </div>
                  <h4 style={{ fontSize: "1rem", marginBottom: "6px" }}>{etapa.title}</h4>
                  <p style={{ fontSize: "0.82rem", opacity: 0.9 }}>{etapa.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Grid de Áreas com Vagas */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
              gap: "20px",
              marginBottom: "10px",
            }}
          >
            {processoAreas.map((area) => (
              <div
                key={area.id}
                style={{
                  background: "#fff",
                  border: "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  padding: "22px",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div style={{ color: "var(--enactus-purple)", fontSize: "1.5rem", marginBottom: "10px" }}>
                  <i className={area.icon || "fas fa-users"}></i>
                </div>
                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "6px" }}>{area.title}</h4>
                <p style={{ fontSize: "0.85rem", color: "var(--color-muted)", lineHeight: 1.5 }}>
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================================
           RODAPÉ (Inspirado no design de enactus.org.br)
           ======================================================================= */}
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <img src="/logo-enactus-brasil.svg" alt="Logo Enactus Brasil" />
              <p>
                Acreditamos que investindo em estudantes que aplicam a ação empreendedora e empoderam outras pessoas,{" "}
                <strong>criamos um mundo melhor para todos nós</strong>.
              </p>
              <div className="footer-socials">
                <a
                  href="https://www.instagram.com/enactusunimetrocampwyden"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn"
                  title="Instagram Enactus UniMetrocamp Wyden"
                  aria-label="Instagram Enactus UniMetrocamp Wyden"
                >
                  <i className="fab fa-instagram"></i>
                </a>
                <a
                  href="https://www.linkedin.com/company/enactus-brasil"
                  aria-label="LinkedIn Enactus Brasil"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn"
                  title="LinkedIn"
                >
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
            </div>

            <div className="footer-col">
              <h5>Navegação Rápida</h5>
              <ul className="footer-links">
                <li><a href="#inicio"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Início</a></li>
                <li><a href="#comunicados"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Mural de Comunicados</a></li>
                <li><a href="#calendario"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Calendário e Prazos</a></li>
                <li><a href="#processo-seletivo"><i className="fas fa-chevron-right" style={{ fontSize: "0.7rem" }}></i> Processo Seletivo</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h5>Fale com o RH</h5>
              <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                <i className="fas fa-map-marker-alt" style={{ color: "var(--enactus-yellow)" }}></i> <strong>Campus UniMetrocamp:</strong><br />
                Rua Dr. Sales de Oliveira, 1661 - Vila Industrial, Campinas - SP
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <div>
              &copy; 2026 <strong>RH Enactus UniMetrocamp Wyden</strong>. Todos os direitos reservados.
            </div>
            <div>
              Inspirado na identidade oficial de{" "}
              <a href="https://enactus.org.br" target="_blank" rel="noopener noreferrer" style={{ color: "var(--enactus-yellow)", fontWeight: 600 }}>
                Enactus Brasil
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* =======================================================================
           MODAL 1: VISUALIZAR COMUNICADO COMPLETO
           ======================================================================= */}
      {activeModal === "viewComunicado" && selectedComunicado && (
        <div className="modal-overlay active" id="viewComunicadoModal">
          <div className="modal-container">
            <div className="modal-header">
              <h3 id="viewComunicadoTitle">
                <i className="fas fa-bullhorn"></i> {selectedComunicado.title}
              </h3>
              <button className="modal-close" aria-label="Fechar" onClick={() => setActiveModal(null)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div
                id="viewComunicadoMeta"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  marginBottom: "20px",
                  paddingBottom: "14px",
                  borderBottom: "1px solid var(--color-border)",
                  flexWrap: "wrap",
                }}
              >
                <span className={`badge ${getCategoryBadgeClass(selectedComunicado.category)}`}>
                  {selectedComunicado.categoryName}
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-muted)" }}>
                  <i className="far fa-calendar-alt"></i> Publicado em {selectedComunicado.date}
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--color-muted)" }}>
                  <i className="far fa-user"></i> Autor: <strong>{selectedComunicado.author}</strong>
                </span>
              </div>
              <div id="viewComunicadoBody">
                <div style={{ fontSize: "0.95rem", color: "var(--color-dark)" }}>
                  {selectedComunicado.content.split("\n\n").map((p, idx) => (
                    <p key={idx} style={{ marginBottom: "14px", lineHeight: 1.6 }}>
                      {p}
                    </p>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: "25px",
                    padding: "16px 20px",
                    backgroundColor: "var(--color-light-bg)",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <i className="fas fa-paperclip" style={{ color: "var(--enactus-purple)", fontSize: "1.3rem" }}></i>
                    <div>
                      <strong style={{ fontSize: "0.88rem", display: "block" }}>
                        Documento / Anexo Oficial do Comunicado
                      </strong>
                      <span style={{ fontSize: "0.78rem", color: "var(--color-muted)" }}>
                        Formato PDF • Arquivo Oficial RH Enactus UniMetrocamp
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => showToast("Download do documento do comunicado iniciado!")}
                  >
                    <i className="fas fa-download"></i> Baixar Arquivo
                  </button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setActiveModal(null)}>
                Fechar
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  showToast("Comunicado marcado como lido!");
                  setActiveModal(null);
                }}
              >
                <i className="fas fa-check"></i> Ciente do Comunicado
              </button>
            </div>
          </div>
        </div>
      )}

      <div role="status" className={`toast-notice ${toastMsg ? "show" : ""}`}>{toastMsg}</div>
    </>
  );
}
