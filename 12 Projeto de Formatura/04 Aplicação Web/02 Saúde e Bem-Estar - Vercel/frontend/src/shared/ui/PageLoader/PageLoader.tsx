import { LoadingState } from "@/shared/ui/system";

type PageLoaderProps = {
  label?: string;
};

export function PageLoader({ label = "Carregando..." }: PageLoaderProps) {
  return <LoadingState label={label} surface="page" variant="spinner" />;
}

