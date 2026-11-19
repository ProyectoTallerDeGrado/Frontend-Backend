import { AuthShell } from "./auth-shell";
import { SuccessNotice } from "./form-notice";
import { LoginForm } from "./login-form";

type LoginViewProps = {
  /** Acaba de restablecer su contraseña. */
  reset?: boolean;
};

export function LoginView({ reset = false }: LoginViewProps) {
  return (
    <AuthShell
      title="Acceso administrativo"
      subtitle="Ingresa con tu cuenta institucional para continuar."
    >
      {reset && <SuccessNotice>Contraseña actualizada. Ya puedes iniciar sesión.</SuccessNotice>}
      <LoginForm />
    </AuthShell>
  );
}
