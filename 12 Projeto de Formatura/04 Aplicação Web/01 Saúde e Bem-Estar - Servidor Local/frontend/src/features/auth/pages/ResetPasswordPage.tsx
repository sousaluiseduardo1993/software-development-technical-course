import { Link, Typography } from "@/shared/ui/mui";
import { Link as RouterLink } from "react-router-dom";
import { ResetPasswordForm } from "@/features/auth/components/forms/ResetPasswordForm";
import { AuthPageFrame } from "@/features/auth/components/layout/AuthPageFrame";
import { LockResetRoundedIcon } from "@/shared/ui/icons";
import { ROUTES } from "@/shared/navigation/routes";

export function ResetPasswordPage() {
  return (
    <AuthPageFrame
      eyebrow="Acesso seguro"
      title="Redefinir senha"
      subtitle="Crie uma nova senha para recuperar o acesso à sua conta com segurança."
      icon={<LockResetRoundedIcon />}
      footer={
        <Typography variant="body2" color="text.secondary">
          Lembrou sua senha?{" "}
          <Link
            component={RouterLink}
            to={ROUTES.login}
            fontWeight={800}
            underline="hover"
          >
            Entrar
          </Link>
        </Typography>
      }
    >
      <ResetPasswordForm />
    </AuthPageFrame>
  );
}





