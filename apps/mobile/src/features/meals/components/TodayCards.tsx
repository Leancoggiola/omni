import {
  formatDaysSince,
  formatMealDayLabel,
  formatMealTurn,
  MEAL_DISH_EFFORT_LABELS,
  MEAL_SLOT_LABELS,
} from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { CheckIcon, ListBulletsIcon, PencilSimpleIcon, ShuffleIcon, SparkleIcon } from 'phosphor-react-native';
import { XStack, YStack } from 'tamagui';

import { Badge, Banner, Button, Paragraph, SectionCard, SegmentedControl, Switch } from '@/shared/ui';

import { DishTitle } from './DishTitle';
import { Overline } from './Overline';
import { formatCookedOn, formatLeftoverExpiry } from '../utils/mealFormat';

import type { Meal, MealLeftover, MealSlot, MealSuggestionPick, MealTurn } from '@omni/shared/meals';

const SLOT_OPTIONS = [
  { value: 'LUNCH', label: MEAL_SLOT_LABELS.LUNCH },
  { value: 'DINNER', label: MEAL_SLOT_LABELS.DINNER },
] as const;

type DecideCardProps = {
  turn: MealTurn;
  today: string;
  repeatWindowDays: number;
  primary: boolean;
  loading: boolean;
  onSlotChange: (slot: MealSlot) => void;
  onSuggest: () => void;
};

/**
 * «Próxima comida»: el turno (con el segmentado para cambiarlo a mano), la regla del sorteo y «Sugerime». Con
 * sobras pendientes arriba, «Sugerime» va en outline (un solo primario por pantalla).
 */
export function DecideCard({
  turn,
  today,
  repeatWindowDays,
  primary,
  loading,
  onSlotChange,
  onSuggest,
}: DecideCardProps) {
  return (
    <SectionCard>
      <YStack gap={SPACING.md}>
        <YStack gap={SPACING['3xs']}>
          <Overline>Próxima comida</Overline>
          <DishTitle>{formatMealTurn(turn, today)}</DishTitle>
        </YStack>
        <SegmentedControl data={SLOT_OPTIONS} value={turn.slot} onChange={onSlotChange} accessibilityLabel="Turno" />
        <Paragraph color="dimmed" fontSize={FONT_SIZE.md}>
          {`Omni elige un plato del catálogo que no hayan comido en los últimos ${repeatWindowDays} días.`}
        </Paragraph>
        <Button
          fullWidth
          size="lg"
          variant={primary ? 'filled' : 'outline'}
          leftSection={SparkleIcon}
          loading={loading}
          onPress={onSuggest}
        >
          Sugerime
        </Button>
      </YStack>
    </SectionCard>
  );
}

type SuggestionCardProps = {
  turn: MealTurn;
  pick: MealSuggestionPick;
  discarded: number;
  exhausted: boolean;
  repeatWindowDays: number;
  saving: boolean;
  loading: boolean;
  onChoose: () => void;
  onAnother: () => void;
  onRestart: () => void;
  onPickMyself: () => void;
};

/** Por qué se sugiere: «Hace 9 días que no lo comen.», «Todavía no lo comieron.» o el aviso del catálogo corto. */
function suggestionReason(pick: MealSuggestionPick, discarded: number): string {
  const base = pick.fallback
    ? 'Es el plato que hace más que no comen.'
    : pick.daysSinceLastEaten === null
      ? 'Todavía no lo comieron.'
      : `${formatDaysSince(pick.daysSinceLastEaten)} que no lo comen.`;
  if (discarded === 0) return base;
  return `${base} Ya descartaste ${discarded === 1 ? '1 plato' : `${discarded} platos`} en esta ronda.`;
}

/**
 * Sugerencia del sorteo: plato, cuánto hace que no lo comen, esfuerzo y turno («Solo cena») y «La elijo» (registra
 * directo), «Otra» y «Elegir yo». Si la ventana dejó todo afuera lo avisa («Catálogo corto»); si la ronda se quedó sin
 * opciones muestra el último plato con «Empezar de nuevo».
 */
export function SuggestionCard({
  turn,
  pick,
  discarded,
  exhausted,
  repeatWindowDays,
  saving,
  loading,
  onChoose,
  onAnother,
  onRestart,
  onPickMyself,
}: SuggestionCardProps) {
  const slotName = turn.slot === 'LUNCH' ? 'el almuerzo' : 'la cena';
  const onlySlot = pick.dish.slot === 'BOTH' ? null : `Solo ${MEAL_SLOT_LABELS[pick.dish.slot].toLowerCase()}`;
  const reason =
    exhausted && pick.daysSinceLastEaten === null
      ? 'Todavía no lo comieron.'
      : suggestionReason(pick, exhausted ? 0 : discarded);

  return (
    <SectionCard>
      <YStack gap={SPACING.md} accessibilityLiveRegion="polite">
        <XStack alignItems="center" justifyContent="space-between" gap={SPACING.sm}>
          <Overline>{`Sugerencia para ${slotName}`}</Overline>
          <Badge color={pick.daysSinceLastEaten === null ? 'primary' : 'dimmed'}>
            {formatDaysSince(pick.daysSinceLastEaten)}
          </Badge>
        </XStack>
        <DishTitle>{pick.dish.name}</DishTitle>
        {pick.dish.effort || onlySlot ? (
          <XStack gap={SPACING.xs} flexWrap="wrap">
            {pick.dish.effort ? (
              <Badge color="primary" size="md">
                {MEAL_DISH_EFFORT_LABELS[pick.dish.effort]}
              </Badge>
            ) : null}
            {onlySlot ? (
              <Badge color="primary" size="md">
                {onlySlot}
              </Badge>
            ) : null}
          </XStack>
        ) : null}
        <Paragraph color="dimmed" fontSize={FONT_SIZE.md}>
          {reason}
        </Paragraph>
        {exhausted ? (
          <Banner color="info">{`No quedan más opciones\nYa viste todos los platos para ${slotName}. Elegí uno o empezá de nuevo.`}</Banner>
        ) : pick.fallback ? (
          <Banner color="info">{`Catálogo corto\nTodos los platos para ${slotName} se comieron en los últimos ${repeatWindowDays} días.`}</Banner>
        ) : null}
        <Button fullWidth size="lg" leftSection={CheckIcon} loading={saving} onPress={onChoose}>
          La elijo
        </Button>
        {exhausted ? (
          <Button fullWidth variant="outline" onPress={onRestart} disabled={saving}>
            Empezar de nuevo
          </Button>
        ) : (
          <Button
            fullWidth
            variant="outline"
            leftSection={ShuffleIcon}
            loading={loading}
            disabled={saving}
            onPress={onAnother}
          >
            Otra
          </Button>
        )}
        <Button fullWidth variant="subtle" leftSection={ListBulletsIcon} disabled={saving} onPress={onPickMyself}>
          Elegir yo
        </Button>
      </YStack>
    </SectionCard>
  );
}

type RegisteredCardProps = {
  meal: Meal;
  today: string;
  author: string | null;
  leftoverBusy: boolean;
  onLeftoversChange: (on: boolean) => void;
  onChange: () => void;
};

/** Detalle de lo registrado: «De sobras · Registraste vos», «Cheat meal · fuera del catálogo», vencimiento de sobras. */
function registeredDetail(meal: Meal, today: string, author: string | null): string {
  const parts: string[] = [];
  if (meal.kind === 'LEFTOVER') parts.push('De sobras');
  if (meal.kind === 'OTHER') parts.push(meal.isCheat ? 'Cheat meal · fuera del catálogo' : 'Fuera del catálogo');
  if (author) parts.push(author);
  if (meal.leftover && !meal.leftover.consumed) {
    parts.push(`las sobras vencen ${formatMealDayLabel(meal.leftover.expiresOn, today)}`);
  }
  const detail = parts.join(' · ');
  return detail.charAt(0).toUpperCase() + detail.slice(1);
}

/**
 * Turno ya registrado: badge «Registrada», qué se comió, quién lo registró y, si tiene plato, el switch «Quedaron
 * sobras» (deshabilitado si esas sobras ya se comieron). «Cambiar» abre las opciones para reemplazarlo o borrarlo.
 */
export function RegisteredCard({
  meal,
  today,
  author,
  leftoverBusy,
  onLeftoversChange,
  onChange,
}: RegisteredCardProps) {
  const title = meal.kind === 'SKIPPED' ? 'Salteada' : (meal.name ?? '');
  const overline = `${formatMealTurn(meal, today)}${meal.kind === 'LEFTOVER' ? ' · sobras' : ''}`;
  const detail = registeredDetail(meal, today, author);

  return (
    <SectionCard>
      <YStack gap={SPACING.md}>
        <XStack alignItems="center" justifyContent="space-between" gap={SPACING.sm}>
          <Overline>{overline}</Overline>
          <Badge color="success">{meal.kind === 'SKIPPED' ? 'Salteada' : 'Registrada'}</Badge>
        </XStack>
        <DishTitle>{title}</DishTitle>
        {detail ? (
          <Paragraph color="dimmed" fontSize={FONT_SIZE.md}>
            {detail}
          </Paragraph>
        ) : null}
        {meal.dishId && meal.kind !== 'OTHER' && meal.kind !== 'SKIPPED' ? (
          <Switch
            checked={Boolean(meal.leftover)}
            onCheckedChange={onLeftoversChange}
            label="Quedaron sobras"
            description="Te las sugerimos primero en los próximos 3 días."
            disabled={leftoverBusy || Boolean(meal.leftover?.consumed)}
          />
        ) : null}
        <Button fullWidth variant="outline" leftSection={PencilSimpleIcon} onPress={onChange}>
          Cambiar
        </Button>
      </YStack>
    </SectionCard>
  );
}

type LeftoverCardProps = {
  leftovers: readonly MealLeftover[];
  today: string;
  saving: boolean;
  onEat: () => void;
  onDismiss: () => void;
};

/**
 * Sobras pendientes, arriba de todo y antes del sorteo: la que vence primero con «Comer sobras» (el primario) y «Ahora
 * no», que la oculta solo para este turno. Si hay más, una línea con las demás.
 */
export function LeftoverCard({ leftovers, today, saving, onEat, onDismiss }: LeftoverCardProps) {
  const [first, ...rest] = leftovers;
  if (!first) return null;

  return (
    <SectionCard>
      <YStack gap={SPACING.md}>
        <YStack gap={SPACING['2xs']}>
          <Paragraph fontSize={FONT_SIZE.lg} fontWeight="700">
            {`Tenés sobras de ${first.name}`}
          </Paragraph>
          <Paragraph color="dimmed" fontSize={FONT_SIZE.md}>
            {`${formatCookedOn(first.cookedOn, today).replace(/^d/, 'D')} · ${formatLeftoverExpiry(first.expiresOn, today)}`}
          </Paragraph>
        </YStack>
        <Button fullWidth loading={saving} onPress={onEat}>
          Comer sobras
        </Button>
        <Button fullWidth variant="subtle" disabled={saving} onPress={onDismiss}>
          Ahora no
        </Button>
        {rest.length > 0 ? (
          <Paragraph color="dimmed" fontSize={FONT_SIZE.sm}>
            {`También quedan sobras de ${rest
              .map(leftover => `${leftover.name} (${formatLeftoverExpiry(leftover.expiresOn, today)})`)
              .join(', ')}.`}
          </Paragraph>
        ) : null}
      </YStack>
    </SectionCard>
  );
}
