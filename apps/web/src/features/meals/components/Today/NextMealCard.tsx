import { FC, ReactNode } from 'react';
import { Group, Paper, Stack, ThemeIcon, Title } from '@mantine/core';

import { Overline } from '@/shared/ui';

import { ForkKnifeIcon } from '@phosphor-icons/react';

interface NextMealCardProps {
  overline: string;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}

/** La card principal del turno: overline, el título grande y lo que corresponda al estado (sorteo, registrada…). */
export const NextMealCard: FC<NextMealCardProps> = ({ overline, title, badge, children }) => (
  <Paper component="section" p="xl" aria-labelledby="meals-hero-title" aria-live="polite">
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Stack gap="3xs" miw={0}>
          <Overline>{overline}</Overline>
          <Title id="meals-hero-title" order={2} fz="1.75rem" lh="2.25rem">
            {title}
          </Title>
        </Stack>
        {badge ?? (
          <ThemeIcon variant="light" color="terracotta" size="3rem" radius="lg" aria-hidden>
            <ForkKnifeIcon size="1.5rem" />
          </ThemeIcon>
        )}
      </Group>
      {children}
    </Stack>
  </Paper>
);
