import { Link, Typography } from "@/shared/ui/mui";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { LoginForm } from "@/features/auth/components/forms/LoginForm";
import { AuthPageFrame } from "@/features/auth/components/layout/AuthPageFrame";
import { LoginRoundedIcon } from "@/shared/ui/icons";
import { ROUTES } from "@/shared/navigation/routes";

export function LoginPage() {
  const location = useLocation();

  return (
    <AuthPageFrame
      eyebrow="Bem-vindo de volta"
      title="Entrar no Saúde e Bem-Estar"
      subtitle="Acesse seu painel e continue organizando seus hábitos, treinos, refeições e hidratação."
      icon={<LoginRoundedIcon />}
      footer={
        <Typography variant="body2" color="text.secondary">
          Não tem conta?{" "}
          <Link
            component={RouterLink}
            to={ROUTES.register}
            state={{ from: location.state?.from }}
            fontWeight={800}
            underline="hover"
          >
            Cadastre-se
          </Link>
        </Typography>
      }
    >
      <LoginForm />
    </AuthPageFrame>
  );
}




