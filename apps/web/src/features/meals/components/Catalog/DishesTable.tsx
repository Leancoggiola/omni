import { FC, memo } from 'react';
import { ActionIcon, Badge, Menu, Paper, Table, Text } from '@mantine/core';

import { daysSince, formatDaysAgo } from '../../utils/mealFormat';

import type { MealDish } from '@omni/shared/meals';

import { MEAL_DISH_EFFORT_LABELS, MEAL_DISH_SLOT_LABELS } from '@omni/shared/meals';
import { DotsThreeIcon, PauseIcon, PencilSimpleIcon, PlayIcon, TrashIcon } from '@phosphor-icons/react';

interface DishesTableProps {
  dishes: readonly MealDish[];
  today: string;
  onEdit: (dish: MealDish) => void;
  onTogglePause: (dish: MealDish) => void;
  onDelete: (dish: MealDish) => void;
}

interface DishRowProps extends Omit<DishesTableProps, 'dishes'> {
  dish: MealDish;
}

const DishRow = memo(function DishRow({ dish, today, onEdit, onTogglePause, onDelete }: DishRowProps) {
  const days = daysSince(dish.lastEatenOn, today);
  const paused = dish.pausedAt !== null;

  return (
    <Table.Tr>
      <Table.Td>
        <Text fw={600}>{dish.name}</Text>
        {paused && (
          <Badge size="sm" variant="light" color="gray" mt="3xs">
            Pausado
          </Badge>
        )}
      </Table.Td>
      <Table.Td>
        <Text size="sm">{MEAL_DISH_SLOT_LABELS[dish.slot]}</Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm" c={dish.effort ? undefined : 'dimmed'}>
          {dish.effort ? MEAL_DISH_EFFORT_LABELS[dish.effort] : 'Sin definir'}
        </Text>
      </Table.Td>
      <Table.Td>
        <Badge size="sm" variant="light" color={days === null ? 'brand' : 'gray'} tt="none">
          {formatDaysAgo(days)}
        </Badge>
      </Table.Td>
      <Table.Td ta="right">
        <Menu position="bottom-end" withinPortal>
          <Menu.Target>
            <ActionIcon variant="subtle" aria-label={`Opciones de ${dish.name}`}>
              <DotsThreeIcon size="1.25rem" weight="bold" />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item leftSection={<PencilSimpleIcon size="1rem" />} onClick={() => onEdit(dish)}>
              Editar
            </Menu.Item>
            <Menu.Item
              leftSection={paused ? <PlayIcon size="1rem" /> : <PauseIcon size="1rem" />}
              onClick={() => onTogglePause(dish)}
            >
              {paused ? 'Reactivar' : 'Pausar'}
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item color="destructive" leftSection={<TrashIcon size="1rem" />} onClick={() => onDelete(dish)}>
              Borrar
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Table.Td>
    </Table.Tr>
  );
});

/** Catálogo en tabla A-Z: plato, turno, esfuerzo, última vez («Nunca» en color de marca) y el menú de acciones. */
export const DishesTable: FC<DishesTableProps> = ({ dishes, ...rowProps }) => (
  <Paper p="none">
    <Table.ScrollContainer minWidth={560}>
      <Table aria-label="Platos" verticalSpacing="sm" horizontalSpacing="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Plato</Table.Th>
            <Table.Th>Turno</Table.Th>
            <Table.Th>Esfuerzo</Table.Th>
            <Table.Th>Última vez</Table.Th>
            <Table.Th ta="right">Acciones</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {dishes.map(dish => (
            <DishRow key={dish.id} dish={dish} {...rowProps} />
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  </Paper>
);
