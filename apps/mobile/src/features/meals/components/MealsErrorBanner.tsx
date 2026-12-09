import { Banner } from '@/shared/ui';

type MealsErrorBannerProps = {
  message: string;
  help?: string;
};

/** Error de Comidas en un banner destructivo: el mensaje de la API y, debajo, una línea de ayuda del cliente. */
export function MealsErrorBanner({ message, help }: MealsErrorBannerProps) {
  return <Banner color="destructive">{help ? `${message}\n${help}` : message}</Banner>;
}
