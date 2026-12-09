import { FC } from 'react';
import { Text } from '@mantine/core';

import { useItemAuthor } from '@/core/household';

/** «Registraste vos» / «Registró Ana»: quién cargó la comida. Sin autor resuelto no muestra nada. */
export const MealAuthor: FC<{ createdById: string | null }> = ({ createdById }) => {
  const author = useItemAuthor(createdById);
  if (!author || author.kind === 'deleted') return null;

  return (
    <Text size="xs" c="dimmed">
      {author.kind === 'self' ? 'Registraste vos' : `Registró ${author.name.split(' ')[0]}`}
    </Text>
  );
};
