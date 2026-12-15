import { Link, Typography } from "@/shared/ui/mui";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { RegisterForm } from "@/features/auth/components/forms/RegisterForm";
import { AuthPageFrame } from "@/features/auth/components/layout/AuthPageFrame";
import { PersonAddRoundedIcon } from "@/shared/ui/icons";
import { ROUTES } from "@/shared/navigation/routes";

export function RegisterPage() {
  const location = useLocation();

  return (
    <AuthPageFrame
      eyebrow="Comece agora"
      title="Criar conta"
      subtitle="Comece a organizar sua rotina saudável com uma experiência simples, visual e integrada."
      icon={<PersonAddRoundedIcon />}
      footer={
        <Typography variant="body2" color="text.secondary">
          Já possui conta?{" "}
          <Link
            component={RouterLink}
            to={ROUTES.login}
            state={{ from: location.state?.from }}
            fontWeight={800}
            underline="hover"
          >
            Entrar
          </Link>
        </Typography>
      }
    >
      <RegisterForm />
    </AuthPageFrame>
  );
}





