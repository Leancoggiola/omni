import { useEffect, useState } from 'react';

import { appDateKey } from '@omni/shared/common';

const CHECK_INTERVAL_MS = 60_000;

interface MealClock {
  today: string;
  hour: number;
}

/** El día en `APP_TIMEZONE` (el de la API) y la hora del dispositivo. */
function readClock(): MealClock {
  return { today: appDateKey(), hour: new Date().getHours() };
}

/**
 * Día y hora para decidir la próxima comida. Se actualiza cada minuto y al volver a la pestaña (los timers se frenan
 * en segundo plano), así a las 16 h el turno pasa solo a la cena y a la medianoche cambia el día.
 */
export function useMealClock(): MealClock {
  const [clock, setClock] = useState(readClock);

  useEffect(() => {
    const sync = () =>
      setClock(previous => {
        const next = readClock();
        return next.today === previous.today && next.hour === previous.hour ? previous : next;
      });
    const interval = setInterval(sync, CHECK_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return clock;
}
