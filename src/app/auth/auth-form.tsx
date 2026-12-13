"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronDown, CircleAlert, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { loginAction } from "@/app/actions/auth";
import { AppStorage } from "@/lib/storage";

export function AuthForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"idle" | "checking" | "opening">("idle");
  const isSubmitting = phase !== "idle";
  const buttonText = phase === "checking" ? "Entrando…" : phase === "opening" ? "Abrindo painel…" : "Entrar";
  const missingUser = attempted && !username.trim();
  const missingPassword = attempted && !password.trim();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setAttempted(true);
    setError("");
    if (!username.trim() || !password.trim()) {
      const field = !username.trim() ? "username" : "password";
      event.currentTarget.querySelector<HTMLInputElement>(`input[name="${field}"]`)?.focus();
      return;
    }

    setPhase("checking");
    try {
      const result = await loginAction(username, password);
      if (!result.success) {
        setError(result.error ?? "Usuário ou senha incorretos.");
        setPhase("idle");
        return;
      }

      if (result.user) AppStorage.saveAuthUser(result.user);
      setPhase("opening");
      router.replace("/admin");
    } catch {
      setError("Erro de conexão. Tente novamente em instantes.");
      setPhase("idle");
    }
  }

  return (
    <form className="auth-form" method="post" noValidate onSubmit={handleSubmit} onChange={() => setError("")}>
      <div className="auth-field">
        <label htmlFor="loginUser">E-mail ou usuário</label>
        <div className="auth-control">
          <UserRound size={19} aria-hidden="true" />
          <input
            id="loginUser"
            name="username"
            required
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            inputMode="email"
            enterKeyHint={password ? "go" : "next"}
            spellCheck={false}
            value={username}
            onKeyDown={event => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing || !username.trim() || password) return;
              event.preventDefault();
              event.currentTarget.form?.querySelector<HTMLInputElement>("#loginPass")?.focus();
            }}
            onChange={event => setUsername(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={missingUser}
            aria-describedby={missingUser ? "username-error" : undefined}
          />
        </div>
        {missingUser && <p className="auth-warning" id="username-error" role="alert">Informe seu e-mail ou usuário.</p>}
      </div>

      <div className="auth-field">
        <label htmlFor="loginPass">Senha</label>
        <div className="auth-control">
          <LockKeyhole size={19} aria-hidden="true" />
          <input
            id="loginPass"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            value={password}
            onChange={event => setPassword(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={missingPassword}
            aria-describedby={missingPassword ? "password-error" : undefined}
          />
          <button
            type="button"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            aria-controls="loginPass"
            data-visible={showPassword}
            disabled={isSubmitting}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
        {missingPassword && <p className="auth-warning" id="password-error" role="alert">Informe sua senha.</p>}
        <button type="button" className="auth-forgot" aria-expanded={showHelp} aria-controls="auth-help"
          disabled={isSubmitting} onClick={() => setShowHelp(!showHelp)}>
          Esqueci a senha <ChevronDown size={15} aria-hidden="true" />
        </button>
        <div className="auth-help" id="auth-help" aria-hidden={!showHelp}>
          <div><p>Entre em contato com a equipe de RH para redefinir sua senha.</p></div>
        </div>
      </div>

      {error && <p className="auth-warning auth-error" role="alert"><CircleAlert size={16} aria-hidden="true" />{error}</p>}
      <button className="auth-submit" type="submit" disabled={isSubmitting} aria-busy={phase === "checking"} data-phase={phase}>
        {phase === "opening" && <Check size={19} aria-hidden="true" />}
        {buttonText}
        {phase === "idle" && <ArrowRight size={19} aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status">{isSubmitting ? buttonText : ""}</span>
    </form>
  );
}
