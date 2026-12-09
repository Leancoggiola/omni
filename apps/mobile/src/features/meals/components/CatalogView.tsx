import { formatDaysSince } from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import {
  ArrowCounterClockwiseIcon,
  MagnifyingGlassIcon,
  PauseIcon,
  PencilSimpleIcon,
  TrashIcon,
} from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { FlatList, ScrollView, type ListRenderItem } from 'react-native';
import { XStack, YStack } from 'tamagui';

import {
  actionSheet,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Fab,
  FAB_SIZE,
  LoadingState,
  Paragraph,
  TextField,
  usePullToRefresh,
} from '@/shared/ui';

import { useMealDishes } from '../hooks/useMealDishes';
import { countCatalogFilters, filterCatalog } from '../utils/catalogFilter';
import { daysSinceEaten, formatDishMeta } from '../utils/mealFormat';
import { FirstUseState } from './FirstUseState';
import { MealChip } from './MealChip';
import { OptionRow } from './OptionRow';

import type { useMealsActions } from '../hooks/useMealsActions';
import type { CatalogFilter } from '../utils/catalogFilter';
import type { OpenMealsSheet } from '../utils/mealsSheet';
import type { MealDish } from '@omni/shared/meals';

type DishAction = 'edit' | 'pause' | 'unpause' | 'delete';

const FILTER_LABELS: Record<CatalogFilter, string> = {
  ALL: 'Todos',
  LUNCH: 'Almuerzo',
  DINNER: 'Cena',
  PAUSED: 'Pausados',
};

const FILTERS: CatalogFilter[] = ['ALL', 'LUNCH', 'DINNER', 'PAUSED'];

type CatalogViewProps = {
  today: string;
  actions: ReturnType<typeof useMealsActions>;
  openSheet: OpenMealsSheet;
};

/** Separador entre filas del catálogo. */
function Separator() {
  return <YStack height={SPACING['2xs']} />;
}

/**
 * Catálogo del hogar, A-Z: búsqueda, filtros con contador (Todos, Almuerzo, Cena, Pausados), cuánto hace que no comen
 * cada plato («Nunca» en color de marca) y el FAB «Agregar plato». Tocar una fila abre sus acciones (`actionSheet()`):
 * Editar, Pausar o Reactivar y Borrar (con `confirm()`). Una búsqueda sin resultados ofrece agregarlo con el nombre.
 */
export function CatalogView({ today, actions, openSheet }: CatalogViewProps) {
  const { dishes, error, isLoading, mutate } = useMealDishes();
  const [filter, setFilter] = useState<CatalogFilter>('ALL');
  const [query, setQuery] = useState('');
  const refreshControl = usePullToRefresh(mutate);

  const openMenu = useCallback(
    async (dish: MealDish) => {
      const paused = Boolean(dish.pausedAt);
      const choice = await actionSheet<DishAction>({
        title: dish.name,
        options: paused
          ? [
              { value: 'unpause', label: 'Reactivar', icon: ArrowCounterClockwiseIcon },
              { value: 'edit', label: 'Editar', icon: PencilSimpleIcon },
              { value: 'delete', label: 'Borrar', icon: TrashIcon, destructive: true },
            ]
          : [
              { value: 'edit', label: 'Editar', icon: PencilSimpleIcon },
              { value: 'pause', label: 'Pausar', icon: PauseIcon },
              { value: 'delete', label: 'Borrar', icon: TrashIcon, destructive: true },
            ],
      });
      if (choice === 'edit') openSheet({ kind: 'dish', dish });
      if (choice === 'pause') await actions.setDishPaused(dish, true);
      if (choice === 'unpause') await actions.setDishPaused(dish, false);
      if (choice === 'delete') await actions.deleteDish(dish);
    },
    [actions, openSheet]
  );

  const renderItem = useCallback<ListRenderItem<MealDish>>(
    ({ item }) => {
      const paused = Boolean(item.pausedAt);
      const days = daysSinceEaten(item, today);
      return (
        <OptionRow
          title={item.name}
          meta={formatDishMeta(item)}
          muted={paused}
          accessibilityLabel={`Opciones de ${item.name}`}
          right={
            paused ? (
              <Badge color="dimmed">Pausado</Badge>
            ) : (
              <Paragraph fontSize={FONT_SIZE.sm} fontWeight="600" color={days === null ? 'primary' : 'dimmed'}>
                {formatDaysSince(days)}
              </Paragraph>
            )
          }
          onPress={() => void openMenu(item)}
        />
      );
    },
    [openMenu, today]
  );

  if (!dishes && error) return <ErrorState message="No pudimos cargar el catálogo" onRetry={() => void mutate()} />;
  if (isLoading || !dishes) return <LoadingState variant="skeleton" rows={5} />;
  if (dishes.length === 0) {
    return (
      <FirstUseState onTypicals={() => openSheet({ kind: 'typicals' })} onAddDish={() => openSheet({ kind: 'dish' })} />
    );
  }

  const counts = countCatalogFilters(dishes);
  const visible = filterCatalog(dishes, filter, query);
  const trimmed = query.trim();

  return (
    <>
      <FlatList
        data={visible}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={Separator}
        refreshControl={refreshControl}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: FAB_SIZE + SPACING.md * 2 }}
        ListHeaderComponent={
          <YStack gap={SPACING.sm} paddingBottom={SPACING.sm}>
            <TextField
              placeholder="Buscar plato"
              accessibilityLabel="Buscar plato"
              leftSection={MagnifyingGlassIcon}
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              returnKeyType="search"
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Filtrar platos">
              <XStack gap={SPACING.xs}>
                {FILTERS.map(item => (
                  <MealChip
                    key={item}
                    label={`${FILTER_LABELS[item]} · ${counts[item]}`}
                    selected={filter === item}
                    onPress={() => setFilter(item)}
                  />
                ))}
              </XStack>
            </ScrollView>
          </YStack>
        }
        ListEmptyComponent={
          trimmed ? (
            <EmptyState
              icon={MagnifyingGlassIcon}
              title={`No hay platos con «${trimmed}»`}
              description="Revisá cómo lo escribiste o agregalo al catálogo."
              action={
                <Button
                  variant="light"
                  alignSelf="center"
                  onPress={() => openSheet({ kind: 'dish', initialName: trimmed })}
                >
                  {`Agregar «${trimmed}»`}
                </Button>
              }
            />
          ) : (
            <EmptyState icon={MagnifyingGlassIcon} title="No hay platos en este filtro" />
          )
        }
        ListFooterComponent={
          filter === 'PAUSED' && visible.length > 0 ? (
            <Paragraph color="dimmed" fontSize={FONT_SIZE.sm} paddingTop={SPACING.md}>
              Los platos pausados no se sugieren ni aparecen en «Elegir yo». Reactivalos cuando quieras.
            </Paragraph>
          ) : undefined
        }
      />
      <Fab onPress={() => openSheet({ kind: 'dish' })} label="Agregar plato" />
    </>
  );
}
