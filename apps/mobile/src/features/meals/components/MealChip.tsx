import { FONT_SIZE, RADIUS, SIZE, SPACING } from '@omni/shared/theme';
import { XStack } from 'tamagui';

import { Paragraph } from '@/shared/ui';

type MealChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

/** Chip en pill de 44 dp para filtrar o marcar (filtros del catálogo, platos típicos); marcado va en `primarySurface`. */
export function MealChip({ label, selected, onPress, accessibilityLabel }: MealChipProps) {
  return (
    <XStack
      height={SIZE.control.md}
      alignItems="center"
      paddingHorizontal={SPACING.md}
      borderRadius={RADIUS.full}
      borderWidth={1}
      borderColor={selected ? 'primaryBorder' : 'border-color'}
      backgroundColor={selected ? 'primarySurface' : 'backgroundStrong'}
      opacity="press:0.7"
      onPress={onPress}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
    >
      <Paragraph
        color={selected ? 'primary' : 'color'}
        fontSize={FONT_SIZE.md}
        fontWeight={selected ? '700' : '500'}
        numberOfLines={1}
      >
        {label}
      </Paragraph>
    </XStack>
  );
}
