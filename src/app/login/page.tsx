"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { AppStorage } from "@/lib/storage";
import "./login.css";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "info" | "success" | "error" | "";
    html: string;
  }>({ type: "", html: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotTooltip, setShowForgotTooltip] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setStatusMsg({
        type: "error",
        html: "Preencha o e-mail e a senha para continuar.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMsg({
      type: "info",
      html: `Verificando credenciais para ${username.trim()}...`,
    });

    try {
      const result = await loginAction(username, password);

      if (result.success) {
        if (result.user) {
          AppStorage.saveAuthUser(result.user);
        }
        setStatusMsg({
          type: "success",
          html: "Acesso Autorizado! Carregando Painel de Gestão do RH...",
        });
        // Pequena pausa para UX, depois redireciona
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 600);
      } else {
        setIsSubmitting(false);
        setStatusMsg({
          type: "error",
          html: `Acesso Negado: ${result.error ?? "Usuário ou senha incorretos."}`,
        });
      }
    } catch {
      setIsSubmitting(false);
      setStatusMsg({
        type: "error",
        html: "Erro de conexão. Tente novamente em instantes.",
      });
    }
  };

  return (
    <div className="estus-auth-page">
      {/* =======================================================================
           CABEÇALHO
           ======================================================================= */}
      <header className="estus-auth-header">
        <Link href="/" className="estus-auth-brand" title="Voltar à página inicial">
          <img
            src="/logo-rh-enactus-clean.svg"
            alt="RH Enactus UniMetrocamp"
            className="estus-auth-brand-img"
          />
        </Link>

        <Link href="/" className="estus-auth-back-link">
          <span>Voltar ao portal</span>
          <i className="fas fa-arrow-right"></i>
        </Link>
      </header>

      {/* =======================================================================
           LAYOUT PRINCIPAL EM 2 COLUNAS (ESTILO ESTUS AUTH)
           ======================================================================= */}
      <main className="estus-auth-layout">
        {/* Painel Esquerdo: Showcase & Identidade Visual (Story) */}
        <aside className="estus-auth-story" aria-label="Portal de Recursos Humanos Enactus">
          <img src="/login-showcase.jpg" alt="Enactus UniMetrocamp Wyden: identidade do time e horta do projeto" className="estus-story-bg-img" width={1080} height={1080} />
        </aside>

        {/* Painel Direito: Formulário e Acesso (Access) */}
        <section className="estus-auth-access" aria-labelledby="auth-title">
          <div className="estus-form-wrap">
            {/* Aba única de Entrar */}


            {/* Cabeçalho do Formulário */}
            <div className="estus-auth-intro">
              <span className="estus-auth-intro-tag">Acesso ao painel</span>
              <h1 id="auth-title" className="estus-auth-title">
                Bom ter você aqui.
              </h1>
              <p className="estus-auth-subtitle">
                Entre com seu e-mail ou usuário para cuidar do nosso time.
              </p>
            </div>

            {/* Banner de Feedback / Alerta */}
            {statusMsg.type && (
              <div
                className={`estus-alert-banner ${statusMsg.type}`}
                role="alert"
              >
                <i
                  className={`fas ${statusMsg.type === "error"
                    ? "fa-exclamation-circle"
                    : statusMsg.type === "success"
                      ? "fa-check-circle"
                      : "fa-info-circle"
                    }`}
                ></i>
                <div>{statusMsg.html}</div>
              </div>
            )}

            {/* Formulário de Login */}
            <form onSubmit={handleSubmit} noValidate>
              {/* Campo de Usuário */}
              <div className="estus-field">
                <label className="estus-field-label" htmlFor="loginUser">
                  E-mail ou usuário
                </label>
                <div className="estus-input-wrap">
                  <i className="fas fa-user estus-input-icon"></i>
                  <input
                    type="text"
                    id="loginUser"
                    className="estus-input"
                    placeholder="Digite seu e-mail ou usuário"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Campo de Senha */}
              <div className="estus-field">
                <div className="estus-field-row">
                  <label className="estus-field-label" htmlFor="loginPass">
                    Senha
                  </label>
                  <div className="estus-tooltip-wrap">
                    <button
                      type="button"
                      className="estus-field-link"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowForgotTooltip((prev) => !prev);
                      }}
                      onBlur={() => setShowForgotTooltip(false)}
                      aria-describedby="forgot-pass-tooltip"
                    >
                      <span>Esqueci a senha</span>
                      <i className="fas fa-question-circle" style={{ fontSize: "0.72rem", opacity: 0.75 }}></i>
                    </button>
                    <div
                      id="forgot-pass-tooltip"
                      className={`estus-tooltip-bubble ${showForgotTooltip ? "visible" : ""}`}
                      role="tooltip"
                    >
                      <div className="estus-tooltip-content">
                        <i className="fas fa-info-circle"></i>
                        <span>Para redefinir sua senha, entre em contato com o RH.</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="estus-input-wrap">
                  <i className="fas fa-lock estus-input-icon"></i>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="loginPass"
                    className="estus-input"
                    placeholder="Digite sua senha"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    className="estus-visibility-btn"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={showPassword}
                    title={showPassword ? "Ocultar senha" : "Ver senha"}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                  </button>
                </div>
              </div>

              {/* Botão de Envio (Pill Estus) */}
              <button
                type="submit"
                className="estus-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin"></i>
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt"></i>
                    <span>Entrar</span>
                  </>
                )}
              </button>
            </form>

            {/* Rodapé do Form */}
            <div className="estus-auth-footer">
              <span>RH Enactus UniMetrocamp Wyden. Todos os direitos reservados.</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
