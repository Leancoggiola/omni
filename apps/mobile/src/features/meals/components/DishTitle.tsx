import { DisplayTitle } from '@/shared/ui';

/** Nombre del plato en la tarjeta principal de Hoy, en `display` y sin palabra resaltada. */
export function DishTitle({ children }: { children: string }) {
  return (
    <DisplayTitle size="md" accent="" header={false} numberOfLines={3}>
      {children}
    </DisplayTitle>
  );
}
