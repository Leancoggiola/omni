import { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Group, Paper, SimpleGrid, Text, ThemeIcon, UnstyledButton } from '@mantine/core';

import { MEALS_TAB_PATHS } from '../MealsHeader';

import { ClockCounterClockwiseIcon, HamburgerIcon, ListBulletsIcon, SkipForwardIcon } from '@phosphor-icons/react';

interface QuickActionsProps {
  skipLabel: string;
  disabled: boolean;
  onPick: () => void;
  onOther: () => void;
  onSkip: () => void;
}

/** Ícono y texto de un acceso rápido. */
const ActionBody: FC<{ icon: ReactNode; label: string }> = ({ icon, label }) => (
  <Paper p="md" h="100%">
    <Group gap="sm" wrap="nowrap">
      <ThemeIcon variant="light" color="terracotta" size="2.25rem" radius="md" aria-hidden>
        {icon}
      </ThemeIcon>
      <Text fw={600} size="sm">
        {label}
      </Text>
    </Group>
  </Paper>
);

/** Accesos del turno: Elegir yo, Comimos otra cosa, Saltear (sin confirmación: se deshace en el historial) e Historial. */
export const QuickActions: FC<QuickActionsProps> = ({ skipLabel, disabled, onPick, onOther, onSkip }) => (
  <SimpleGrid cols={2} spacing="sm">
    <UnstyledButton onClick={onPick} disabled={disabled}>
      <ActionBody icon={<ListBulletsIcon size="1.125rem" />} label="Elegir yo" />
    </UnstyledButton>
    <UnstyledButton onClick={onOther} disabled={disabled}>
      <ActionBody icon={<HamburgerIcon size="1.125rem" />} label="Comimos otra cosa" />
    </UnstyledButton>
    <UnstyledButton onClick={onSkip} disabled={disabled}>
      <ActionBody icon={<SkipForwardIcon size="1.125rem" />} label={skipLabel} />
    </UnstyledButton>
    <UnstyledButton component={Link} to={MEALS_TAB_PATHS.history}>
      <ActionBody icon={<ClockCounterClockwiseIcon size="1.125rem" />} label="Historial" />
    </UnstyledButton>
  </SimpleGrid>
);
