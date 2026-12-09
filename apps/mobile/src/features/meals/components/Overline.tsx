import { FONT_SIZE } from '@omni/shared/theme';

import { Paragraph } from '@/shared/ui';

/** Rótulo chico en mayúsculas sobre un título («Próxima comida», «Sugerencia para la cena»). */
export function Overline({ children }: { children: string }) {
  return (
    <Paragraph fontSize={FONT_SIZE.xs} fontWeight="700" color="dimmed" textTransform="uppercase" letterSpacing={0.6}>
      {children}
    </Paragraph>
  );
}
