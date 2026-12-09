import { FC, useMemo, useState } from 'react';
import { ActionIcon, Button, Chip, Group, Modal, Paper, Stack, TextInput } from '@mantine/core';

import { ApiError } from '@/shared/api';
import {
  confirm,
  EmptyState,
  ErrorState,
  getErrorMessage,
  LoadingState,
  notifyError,
  notifySuccess,
} from '@/shared/ui';

import { useMealClock } from '../../hooks/useMealClock';
import { useMealDishes } from '../../hooks/useMealDishes';
import { useMealDishMutations } from '../../hooks/useMealDishMutations';
import { useMealSettings } from '../../hooks/useMealSettings';
import { DishFormModal } from '../DishFormModal';
import { MealsHeader } from '../MealsHeader';
import { TypicalDishesPicker } from '../TypicalDishesPicker';
import { DishesTable } from './DishesTable';
import { MealSettingsModal } from './MealSettingsModal';

import type { CreateMealDishPayload, MealDish } from '@omni/shared/meals';

import { normalizeDishName } from '@omni/shared/meals';
import { ForkKnifeIcon, MagnifyingGlassIcon, PlusIcon, SlidersHorizontalIcon } from '@phosphor-icons/react';

type DishFilter = 'ALL' | 'LUNCH' | 'DINNER' | 'PAUSED';

type DishModal = { kind: 'new'; name: string } | { kind: 'edit'; dish: MealDish } | { kind: 'typical' } | null;

/** Cuenta y filtra: Todos, Almuerzo y Cena son los activos; Pausados, los pausados. */
function matchesFilter(dish: MealDish, filter: DishFilter): boolean {
  if (filter === 'PAUSED') return dish.pausedAt !== null;
  if (dish.pausedAt !== null) return false;
  if (filter === 'ALL') return true;
  return dish.slot === filter || dish.slot === 'BOTH';
}

const FILTER_LABELS: Record<DishFilter, string> = {
  ALL: 'Todos',
  LUNCH: 'Almuerzo',
  DINNER: 'Cena',
  PAUSED: 'Pausados',
};

/** «8 platos · 1 pausado · compartido con tu hogar». */
function catalogSubtitle(dishes: readonly MealDish[] | undefined): string {
  if (!dishes) return 'Los platos de tu hogar';
  const paused = dishes.filter(dish => dish.pausedAt !== null).length;
  const active = dishes.length - paused;
  const parts = [`${active} ${active === 1 ? 'plato' : 'platos'}`];
  if (paused > 0) parts.push(`${paused} ${paused === 1 ? 'pausado' : 'pausados'}`);
  return [...parts, 'compartido con tu hogar'].join(' · ');
}

/**
 * Catálogo del hogar: búsqueda y filtros en el cliente sobre una sola key, tabla A-Z, alta y edición en modal, pausar,
 * reactivar y borrar con confirmación, ajustes de las sugerencias y, con el catálogo vacío, los platos típicos. Si la
 * otra persona borró el plato, la API responde 404: se avisa y la lista se revalida sola.
 */
export const CatalogView: FC = () => {
  const { today } = useMealClock();
  const { dishes, isLoading, error, mutate } = useMealDishes();
  const { settings, updateSettings } = useMealSettings();
  const { createDish, createDishesBulk, updateDish, setDishPaused, deleteDish } = useMealDishMutations();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<DishFilter>('ALL');
  const [modal, setModal] = useState<DishModal>(null);
  const [settingsOpened, setSettingsOpened] = useState(false);
  const [addingTypical, setAddingTypical] = useState(false);

  const counts = useMemo(
    () =>
      Object.fromEntries(
        (Object.keys(FILTER_LABELS) as DishFilter[]).map(key => [
          key,
          (dishes ?? []).filter(dish => matchesFilter(dish, key)).length,
        ])
      ) as Record<DishFilter, number>,
    [dishes]
  );

  const normalizedQuery = normalizeDishName(query);
  const shown = (dishes ?? []).filter(
    dish => matchesFilter(dish, filter) && normalizeDishName(dish.name).includes(normalizedQuery)
  );

  const notifyDishError = (err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.status === 404) {
      notifyError('Ese plato ya no existe. Lo borraron desde otro dispositivo; actualizamos el catálogo.');
      setModal(null);
      return;
    }
    notifyError(getErrorMessage(err, fallback));
  };

  const handleCreate = async (payload: CreateMealDishPayload) => {
    await createDish(payload);
    notifySuccess(`Plato agregado: ${payload.name}`);
    setModal(null);
  };

  const handleUpdate = (dish: MealDish) => async (payload: CreateMealDishPayload) => {
    try {
      await updateDish(dish.id, payload);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return notifyDishError(err, '');
      throw err;
    }
    notifySuccess('Plato actualizado');
    setModal(null);
  };

  const handleTogglePause = async (dish: MealDish) => {
    const pause = dish.pausedAt === null;
    try {
      await setDishPaused(dish.id, pause);
      notifySuccess(pause ? 'Plato pausado' : 'Plato reactivado');
    } catch (err) {
      notifyDishError(err, pause ? 'No se pudo pausar el plato' : 'No se pudo reactivar el plato');
    }
  };

  const handleDelete = async (dish: MealDish) => {
    const confirmed = await confirm({
      title: `¿Borrar ${dish.name}?`,
      description: 'Sale del catálogo y no se sugiere más. Las comidas del historial lo siguen mostrando.',
      confirmLabel: 'Borrar plato',
    });
    if (!confirmed) return;
    try {
      await deleteDish(dish.id);
      notifySuccess('Plato borrado');
    } catch (err) {
      notifyDishError(err, 'No se pudo borrar el plato');
    }
  };

  const handleTypical = async (names: string[]) => {
    setAddingTypical(true);
    try {
      const created = await createDishesBulk(names);
      notifySuccess(`Agregaste ${created.length} ${created.length === 1 ? 'plato' : 'platos'}`);
      setModal(null);
    } catch (err) {
      notifyError(getErrorMessage(err, 'No se pudieron agregar los platos'));
    } finally {
      setAddingTypical(false);
    }
  };

  const renderContent = () => {
    if (error) return <ErrorState message="No pudimos cargar el catálogo" onRetry={() => mutate()} />;
    if (isLoading || !dishes) return <LoadingState variant="skeleton" rows={5} />;

    if (dishes.length === 0) {
      return (
        <EmptyState
          icon={<ForkKnifeIcon />}
          title="Todavía no hay platos"
          description="Cargá los que suelen cocinar y Omni les va a sugerir qué comer en cada turno."
          action={
            <Group gap="sm" justify="center">
              <Button onClick={() => setModal({ kind: 'typical' })}>Elegir platos típicos</Button>
              <Button variant="outline" onClick={() => setModal({ kind: 'new', name: '' })}>
                Agregar uno a mano
              </Button>
            </Group>
          }
        />
      );
    }

    const trimmed = query.trim();

    return (
      <>
        <Paper p="md">
          <Stack gap="sm">
            <TextInput
              aria-label="Buscar plato"
              placeholder="Buscar plato"
              leftSection={<MagnifyingGlassIcon size="1rem" />}
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
            />
            <Chip.Group value={filter} onChange={value => setFilter(value as DishFilter)}>
              <Group gap="xs" role="group" aria-label="Filtrar platos">
                {(Object.keys(FILTER_LABELS) as DishFilter[]).map(key => (
                  <Chip key={key} value={key} variant="outline">
                    {FILTER_LABELS[key]} · {counts[key]}
                  </Chip>
                ))}
              </Group>
            </Chip.Group>
          </Stack>
        </Paper>
        {shown.length === 0 ? (
          <EmptyState
            icon={<MagnifyingGlassIcon />}
            title={trimmed ? `No hay platos con «${trimmed}»` : 'No hay platos en este filtro'}
            description={trimmed ? 'Revisá cómo lo escribiste o agregalo al catálogo.' : undefined}
            action={
              trimmed ? (
                <Button
                  variant="light"
                  leftSection={<PlusIcon size="1rem" />}
                  onClick={() => setModal({ kind: 'new', name: trimmed })}
                >
                  Agregar «{trimmed}»
                </Button>
              ) : undefined
            }
          />
        ) : (
          <DishesTable
            dishes={shown}
            today={today}
            onEdit={dish => setModal({ kind: 'edit', dish })}
            onTogglePause={dish => void handleTogglePause(dish)}
            onDelete={dish => void handleDelete(dish)}
          />
        )}
      </>
    );
  };

  return (
    <Stack gap="lg">
      <MealsHeader
        tab="catalog"
        subtitle={catalogSubtitle(dishes)}
        actions={
          <Group gap="sm">
            <ActionIcon
              variant="light"
              size="2.25rem"
              aria-label="Ajustes de Comidas"
              disabled={!settings}
              onClick={() => setSettingsOpened(true)}
            >
              <SlidersHorizontalIcon size="1.125rem" />
            </ActionIcon>
            <Button
              leftSection={<PlusIcon size="1rem" weight="bold" />}
              onClick={() => setModal({ kind: 'new', name: '' })}
            >
              Agregar plato
            </Button>
          </Group>
        }
      />
      {renderContent()}

      <DishFormModal
        key={modal?.kind === 'edit' ? modal.dish.id : modal?.kind === 'new' ? `new|${modal.name}` : 'closed'}
        opened={modal?.kind === 'new' || modal?.kind === 'edit'}
        onClose={() => setModal(null)}
        dish={modal?.kind === 'edit' ? modal.dish : undefined}
        initialName={modal?.kind === 'new' ? modal.name : undefined}
        dishes={dishes ?? []}
        onSubmit={modal?.kind === 'edit' ? handleUpdate(modal.dish) : handleCreate}
      />
      <Modal
        opened={modal?.kind === 'typical'}
        onClose={() => setModal(null)}
        title="Platos típicos"
        centered
        size="lg"
      >
        <TypicalDishesPicker saving={addingTypical} onSubmit={handleTypical} />
      </Modal>
      {settings && (
        <MealSettingsModal
          opened={settingsOpened}
          onClose={() => setSettingsOpened(false)}
          settings={settings}
          onSave={updateSettings}
        />
      )}
    </Stack>
  );
};
