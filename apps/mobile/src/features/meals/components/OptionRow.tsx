import { FONT_SIZE, RADIUS, SPACING } from '@omni/shared/theme';
import { CaretRightIcon } from 'phosphor-react-native';
import { XStack, YStack } from 'tamagui';

import { useSemanticColors } from '@/core/theme';
import { Paragraph } from '@/shared/ui';

import type { ReactNode } from 'react';

const MIN_ROW_HEIGHT = 56;

type OptionRowProps = {
  title: string;
  meta?: string;
  right?: ReactNode;
  chevron?: boolean;
  muted?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
};

/**
 * Fila tocable de Comidas (plato del catálogo, opción de «Elegir yo», sugerencia de «otra cosa»): título, una línea
 * de detalle y, a la derecha, un badge o el chevron. Alto mínimo de 56 dp.
 */
export function OptionRow({
  title,
  meta,
  right,
  chevron = false,
  muted = false,
  onPress,
  accessibilityLabel,
}: OptionRowProps) {
  const colors = useSemanticColors();

  return (
    <XStack
      minHeight={MIN_ROW_HEIGHT}
      alignItems="center"
      gap={SPACING.sm}
      paddingHorizontal={SPACING.sm}
      paddingVertical={SPACING.xs}
      borderRadius={RADIUS.md}
      backgroundColor={onPress ? 'press:hover' : undefined}
      onPress={onPress}
      accessible={Boolean(onPress)}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel ?? (meta ? `${title}, ${meta}` : title)}
    >
      <YStack flex={1} gap={SPACING['3xs']}>
        <Paragraph fontSize={FONT_SIZE.md} fontWeight="600" color={muted ? 'dimmed' : 'color'} numberOfLines={2}>
          {title}
        </Paragraph>
        {meta ? (
          <Paragraph fontSize={FONT_SIZE.sm} color="dimmed" numberOfLines={2}>
            {meta}
          </Paragraph>
        ) : null}
      </YStack>
      {right}
      {chevron ? <CaretRightIcon size={16} color={colors.dimmed} /> : null}
    </XStack>
  );
}
