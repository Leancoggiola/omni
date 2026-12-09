import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { CaretRightIcon } from 'phosphor-react-native';
import { XStack, YStack } from 'tamagui';

import { useSemanticColors } from '@/core/theme';
import { Badge, Button, Paragraph } from '@/shared/ui';

import { mealBadges, mealDisplayName } from '../utils/mealFormat';

import type { Meal } from '@omni/shared/meals';

const SLOT_LABEL_WIDTH = 72;
const MIN_ROW_HEIGHT = 52;

type MealSlotRowProps = {
  slotLabel: string;
  meal: Meal | undefined;
  author: string | null;
  showBadges?: boolean;
  onPress: (meal: Meal) => void;
  onLoad?: () => void;
};

/**
 * Un turno de un día (resumen de Hoy y filas del historial): el turno a la izquierda y lo que se comió, con sus
 * badges y quién lo registró; tocarlo abre sus acciones. Un turno vacío dice «Sin registrar» y, con `onLoad`, «Cargar».
 */
export function MealSlotRow({ slotLabel, meal, author, showBadges = false, onPress, onLoad }: MealSlotRowProps) {
  const colors = useSemanticColors();

  if (!meal) {
    return (
      <XStack minHeight={MIN_ROW_HEIGHT} alignItems="center" gap={SPACING.sm}>
        <Paragraph width={SLOT_LABEL_WIDTH} fontSize={FONT_SIZE.sm} fontWeight="600" color="dimmed">
          {slotLabel}
        </Paragraph>
        <Paragraph flex={1} fontSize={FONT_SIZE.md} color="dimmed" fontStyle="italic">
          Sin registrar
        </Paragraph>
        {onLoad ? (
          <Button size="sm" variant="subtle" onPress={onLoad} accessibilityLabel={`Cargar ${slotLabel.toLowerCase()}`}>
            Cargar
          </Button>
        ) : null}
      </XStack>
    );
  }

  const name = mealDisplayName(meal);
  const badges = showBadges ? mealBadges(meal) : [];

  return (
    <XStack
      minHeight={MIN_ROW_HEIGHT}
      alignItems="center"
      gap={SPACING.sm}
      paddingVertical={SPACING.xs}
      opacity="press:0.7"
      onPress={() => onPress(meal)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Opciones de ${slotLabel.toLowerCase()}: ${name}`}
    >
      <Paragraph width={SLOT_LABEL_WIDTH} fontSize={FONT_SIZE.sm} fontWeight="600" color="dimmed">
        {slotLabel}
      </Paragraph>
      <YStack flex={1} gap={SPACING['3xs']}>
        <Paragraph fontSize={FONT_SIZE.md} fontWeight="600" numberOfLines={2}>
          {name}
        </Paragraph>
        {badges.length > 0 ? (
          <XStack gap={SPACING['2xs']} flexWrap="wrap">
            {badges.map(badge => (
              <Badge key={badge.label} color={badge.color}>
                {badge.label}
              </Badge>
            ))}
          </XStack>
        ) : null}
        {author ? (
          <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
            {author}
          </Paragraph>
        ) : null}
      </YStack>
      <CaretRightIcon size={16} color={colors.dimmed} />
    </XStack>
  );
}
