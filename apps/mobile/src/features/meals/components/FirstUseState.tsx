import { SPACING } from '@omni/shared/theme';
import { ForkKnifeIcon } from 'phosphor-react-native';
import { YStack } from 'tamagui';

import { Button, EmptyState } from '@/shared/ui';

type FirstUseStateProps = {
  onTypicals: () => void;
  onAddDish: () => void;
  onOther?: () => void;
};

/**
 * Primer uso (catálogo vacío): «Elegir platos típicos», «Agregar uno a mano» y, en Hoy, «Comimos otra cosa», que
 * funciona igual sin catálogo.
 */
export function FirstUseState({ onTypicals, onAddDish, onOther }: FirstUseStateProps) {
  return (
    <EmptyState
      icon={ForkKnifeIcon}
      title="Todavía no hay platos"
      description="Cargá los que suelen cocinar y Omni les va a sugerir qué comer en cada turno."
      action={
        <YStack gap={SPACING.sm} alignSelf="stretch">
          <Button fullWidth size="lg" onPress={onTypicals}>
            Elegir platos típicos
          </Button>
          <Button fullWidth variant="outline" onPress={onAddDish}>
            Agregar uno a mano
          </Button>
          {onOther ? (
            <Button fullWidth variant="subtle" onPress={onOther}>
              Comimos otra cosa
            </Button>
          ) : null}
        </YStack>
      }
    />
  );
}
