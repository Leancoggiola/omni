import { FC, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { SegmentedControl, Stack } from '@mantine/core';

import { PageHeader } from '@/shared/ui';

import type { MealsTab } from '../types';

import { NAV_REGISTRY } from '@omni/shared/navigation';
import { ForkKnifeIcon } from '@phosphor-icons/react';

const MEALS_PATH = NAV_REGISTRY.meals.path;

export const MEALS_TAB_PATHS: Record<MealsTab, string> = {
  today: MEALS_PATH,
  catalog: `${MEALS_PATH}/catalog`,
  history: `${MEALS_PATH}/history`,
};

const TAB_OPTIONS = [
  { value: 'today', label: 'Hoy' },
  { value: 'catalog', label: 'Catálogo' },
  { value: 'history', label: 'Historial' },
];

interface MealsHeaderProps {
  tab: MealsTab;
  subtitle: string;
  actions?: ReactNode;
}

/** «¿Qué comemos?» con el subtítulo y las acciones de cada pestaña, y las pestañas Hoy / Catálogo / Historial (rutas). */
export const MealsHeader: FC<MealsHeaderProps> = ({ tab, subtitle, actions }) => {
  const navigate = useNavigate();

  return (
    <Stack gap="lg">
      <PageHeader
        icon={<ForkKnifeIcon size="1.5rem" />}
        title="¿Qué comemos?"
        accent="comemos?"
        subtitle={subtitle}
        actions={actions}
      />
      <SegmentedControl
        aria-label="Secciones de Comidas"
        fullWidth
        value={tab}
        data={TAB_OPTIONS}
        onChange={value => navigate(MEALS_TAB_PATHS[value as MealsTab])}
      />
    </Stack>
  );
};
