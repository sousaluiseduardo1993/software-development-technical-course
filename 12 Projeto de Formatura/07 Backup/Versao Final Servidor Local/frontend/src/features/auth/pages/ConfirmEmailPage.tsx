import { Link, Typography } from "@/shared/ui/mui";
import { Link as RouterLink } from "react-router-dom";
import { ConfirmEmailCard } from "@/features/auth/components/forms/ConfirmEmailCard";
import { AuthPageFrame } from "@/features/auth/components/layout/AuthPageFrame";
import { MarkEmailReadRoundedIcon } from "@/shared/ui/icons";
import { ROUTES } from "@/shared/navigation/routes";

export function ConfirmEmailPage() {
  return (
    <AuthPageFrame
      eyebrow="Proteção da conta"
      title="Confirmar e-mail"
      subtitle="Estamos validando sua solicitação para manter sua conta segura."
      icon={<MarkEmailReadRoundedIcon />}
      footer={
        <Typography variant="body2" color="text.secondary">
          Voltar para o{" "}
          <Link
            component={RouterLink}
            to={ROUTES.login}
            fontWeight={800}
            underline="hover"
          >
            login
          </Link>
        </Typography>
      }
    >
      <ConfirmEmailCard />
    </AuthPageFrame>
  );
}





