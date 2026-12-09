import { FONT_SIZE, RADIUS, SPACING } from '@omni/shared/theme';
import { ClockCounterClockwiseIcon, HamburgerIcon, ListBulletsIcon, SkipForwardIcon } from 'phosphor-react-native';
import { XStack, YStack } from 'tamagui';

import { useSemanticColors } from '@/core/theme';
import { Paragraph } from '@/shared/ui';

import type { MealSlot } from '@omni/shared/meals';
import type { Icon } from 'phosphor-react-native';

const ACTION_HEIGHT = 56;

type QuickActionsProps = {
  slot: MealSlot;
  disabled: boolean;
  onPickMyself: () => void;
  onOther: () => void;
  onSkip: () => void;
  onHistory: () => void;
};

/** Botón de acceso rápido: ícono en cuadro y texto, la mitad del ancho. */
function QuickAction({
  icon: IconComponent,
  label,
  disabled,
  onPress,
}: {
  icon: Icon;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const colors = useSemanticColors();

  return (
    <XStack
      flexBasis="48%"
      flexGrow={1}
      minHeight={ACTION_HEIGHT}
      alignItems="center"
      gap={SPACING.sm}
      paddingHorizontal={SPACING.sm}
      borderRadius={RADIUS.lg}
      borderWidth={1}
      borderColor="glassBorder"
      backgroundColor="surfaceGlass"
      opacity={disabled ? 0.5 : 'press:0.7'}
      onPress={disabled ? undefined : onPress}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <YStack
        width={32}
        height={32}
        borderRadius={RADIUS.sm}
        backgroundColor="primarySurface"
        alignItems="center"
        justifyContent="center"
      >
        <IconComponent size={18} color={colors.primary} />
      </YStack>
      <Paragraph flex={1} fontSize={FONT_SIZE.md} fontWeight="600" numberOfLines={2}>
        {label}
      </Paragraph>
    </XStack>
  );
}

/** Accesos de Hoy para el turno en foco: Elegir yo, Comimos otra cosa, Saltear y el Historial. */
export function QuickActions({ slot, disabled, onPickMyself, onOther, onSkip, onHistory }: QuickActionsProps) {
  return (
    <XStack flexWrap="wrap" gap={SPACING.sm}>
      <QuickAction icon={ListBulletsIcon} label="Elegir yo" disabled={disabled} onPress={onPickMyself} />
      <QuickAction icon={HamburgerIcon} label="Comimos otra cosa" disabled={disabled} onPress={onOther} />
      <QuickAction
        icon={SkipForwardIcon}
        label={slot === 'LUNCH' ? 'Saltear el almuerzo' : 'Saltear la cena'}
        disabled={disabled}
        onPress={onSkip}
      />
      <QuickAction icon={ClockCounterClockwiseIcon} label="Historial" disabled={false} onPress={onHistory} />
    </XStack>
  );
}
