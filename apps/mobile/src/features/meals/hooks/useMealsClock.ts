import { appDateKey } from '@omni/shared/common';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const CHECK_INTERVAL_MS = 60_000;

/** Día vigente (`YYYY-MM-DD`, en `APP_TIMEZONE`) y hora del dispositivo, al día cada minuto y al volver a primer plano. */
export function useMealsClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const sync = () => setNow(new Date());
    const interval = setInterval(sync, CHECK_INTERVAL_MS);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') sync();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  return { today: appDateKey(now), hour: now.getHours() };
}
