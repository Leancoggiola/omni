import { RADIUS } from '@omni/shared/theme';
import { XStack } from 'tamagui';

import { Paragraph } from '../Paragraph';
import type { InlineAlign } from '../types';

export type BadgeColor = 'accent' | 'primary' | 'destructive' | 'dimmed' | 'success' | 'warning';
type BadgeVariant = 'filled' | 'light' | 'outline';
type BadgeSize = 'sm' | 'md';

type BadgeProps = {
  children: string;
  color: BadgeColor;
  variant?: BadgeVariant;
  size?: BadgeSize;
  alignSelf?: InlineAlign;
};

/**
 * Fondo lleno, texto encima, wash y texto sobre el wash de cada color. El texto de cada
 * relleno sale de `onFill` (`onAccentFill`, `onDimmed`): oscuro sobre los fondos claros de dark.
 * Terracota usa el tono y el texto del Badge filled de web (`$accentFill`/`$onAccentFill`).
 */
const BADGE_TOKENS = {
  accent: {
    fill: 'accentFill',
    onFill: 'onAccentFill',
    surface: 'accentSurface',
    text: 'accent',
    border: 'accentBorder',
  },
  primary: {
    fill: 'primaryFill',
    onFill: 'onPrimaryFill',
    surface: 'primarySurface',
    text: 'primary',
    border: 'primaryBorder',
  },
  destructive: {
    fill: 'destructiveFill',
    onFill: 'onDestructive',
    surface: 'errorSurface',
    text: 'destructive',
    border: 'destructiveBorder',
  },
  dimmed: {
    fill: 'dimmed',
    onFill: 'onDimmed',
    surface: 'disabledSurface',
    text: 'dimmed',
    border: 'border-color',
  },
  success: {
    fill: 'successFill',
    onFill: 'onSuccessFill',
    surface: 'successSurface',
    text: 'success',
    border: 'successBorder',
  },
  warning: {
    fill: 'warning',
    onFill: 'onDimmed',
    surface: 'warningSurface',
    text: 'warning',
    border: 'warningBorder',
  },
} as const satisfies Record<BadgeColor, Record<'fill' | 'onFill' | 'surface' | 'text' | 'border', string>>;

/** Alto y fuente de `Badge` de Mantine (`--badge-height-*`, `--badge-fz-*`). */
const SIZES = {
  sm: { height: 18, fontSize: 10, paddingX: 9 },
  md: { height: 22, fontSize: 11, paddingX: 11 },
} as const;

/**
 * Equivalente de `Badge` de Mantine: pill en mayúsculas, 700. `color`: `accent` es el terracota del tipo de media;
 * `primary`, la marca («De sobras», «Rápida»); `destructive`, lo que es
 * una excepción («Cheat meal»); `dimmed`, el gris de "Próximamente"; `success`, lo terminado o a favor ("Saldada", "Te deben"); `warning`, el ámbar
 * de "Por vencer" (de un solo tono: va en `outline`, no hay un wash legible).
 */
export function Badge({ children, color, variant = 'light', size = 'sm', alignSelf = 'flex-start' }: BadgeProps) {
  const t = BADGE_TOKENS[color];
  const metrics = SIZES[size];
  const background = variant === 'filled' ? t.fill : variant === 'outline' ? 'transparent' : t.surface;
  const text = variant === 'filled' ? t.onFill : t.text;

  return (
    <XStack
      alignSelf={alignSelf}
      height={metrics.height}
      paddingHorizontal={metrics.paddingX}
      alignItems="center"
      borderRadius={RADIUS.full}
      borderWidth={variant === 'outline' ? 1 : 0}
      borderColor={t.border}
      backgroundColor={background}
    >
      <Paragraph
        color={text}
        fontSize={metrics.fontSize}
        lineHeight={`${metrics.fontSize * 1.2}px`}
        fontWeight="700"
        letterSpacing={0.25}
        textTransform="uppercase"
        numberOfLines={1}
      >
        {children}
      </Paragraph>
    </XStack>
  );
}
