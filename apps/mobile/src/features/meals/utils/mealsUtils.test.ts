import { dish, leftover, meal, TODAY } from '../fixtures';
import { countCatalogFilters, filterCatalog } from './catalogFilter';
import { buildDishChoices } from './dishChoices';
import {
  daysSinceEaten,
  formatDishMeta,
  formatHistoryDay,
  isDuplicateDishName,
  mealBadges,
  mealDisplayName,
} from './mealFormat';
import { deleteMealTitle, mealSavedMessage, mealSkippedMessage } from './mealMessages';

const dishes = [
  dish({ id: 'a', name: 'Albóndigas', slot: 'LUNCH' }),
  dish({ id: 'b', name: 'Milanesas', lastEatenOn: '2026-11-21', effort: 'QUICK' }),
  dish({ id: 'c', name: 'Pollo al horno', slot: 'DINNER', lastEatenOn: '2026-11-18' }),
  dish({ id: 'd', name: 'Tarta', lastEatenOn: TODAY }),
  dish({ id: 'e', name: 'Locro', pausedAt: '2026-11-01' }),
];

describe('buildDishChoices', () => {
  it('ordena los aptos del que hace más que no comen al más reciente y separa los del otro turno', () => {
    const choices = buildDishChoices(dishes, [leftover()], { date: TODAY, slot: 'DINNER' }, '');
    expect(choices.leftovers.map(item => item.id)).toEqual(['l1']);
    expect(choices.forSlot.map(item => item.id)).toEqual(['c', 'b', 'd']);
    expect(choices.otherSlot.map(item => item.id)).toEqual(['a']);
    expect(choices.otherSlotTitle).toBe('Solo almuerzo');
  });

  it('deja afuera los pausados, las sobras vencidas o posteriores y filtra sin tildes', () => {
    const late = leftover({ id: 'l2', cookedOn: '2026-12-01', expiresOn: '2026-12-04' });
    const expired = leftover({ id: 'l3', cookedOn: '2026-11-25', expiresOn: '2026-11-28' });
    const choices = buildDishChoices(dishes, [late, expired], { date: TODAY, slot: 'LUNCH' }, 'albondigas');
    expect(choices.leftovers).toEqual([]);
    expect(choices.forSlot.map(item => item.id)).toEqual(['a']);
    expect(choices.otherSlot).toEqual([]);
  });
});

describe('catálogo', () => {
  it('cuenta cada filtro (los de los dos turnos van en ambos) y busca sin mayúsculas ni tildes', () => {
    expect(countCatalogFilters(dishes)).toEqual({ ALL: 5, LUNCH: 3, DINNER: 3, PAUSED: 1 });
    expect(filterCatalog(dishes, 'PAUSED', '').map(item => item.id)).toEqual(['e']);
    expect(filterCatalog(dishes, 'ALL', 'POLLO').map(item => item.id)).toEqual(['c']);
  });

  it('detecta un nombre repetido salvo el del plato que se edita', () => {
    expect(isDuplicateDishName(dishes, '  milanesas ')).toBe(true);
    expect(isDuplicateDishName(dishes, 'Milanesas', 'b')).toBe(false);
  });
});

describe('mealFormat', () => {
  it('arma el detalle del plato y cuánto hace que no lo comen', () => {
    expect(formatDishMeta(dishes[1]!)).toBe('Almuerzo y cena · Rápida');
    expect(daysSinceEaten(dishes[1]!, TODAY)).toBe(9);
    expect(daysSinceEaten(dishes[0]!, TODAY)).toBeNull();
    expect(daysSinceEaten(dish({ id: 'f', name: 'F', lastEatenOn: '2026-12-01' }), TODAY)).toBe(0);
  });

  it('pone los badges del historial en orden', () => {
    expect(mealBadges(meal({ kind: 'LEFTOVER', leftover: { id: 'x', expiresOn: TODAY, consumed: false } }))).toEqual([
      { label: 'De sobras', color: 'primary' },
      { label: 'Dejó sobras', color: 'accent' },
    ]);
    expect(mealBadges(meal({ kind: 'OTHER', isCheat: true, dishId: null })).map(badge => badge.label)).toEqual([
      'Cheat meal',
      'Fuera del catálogo',
    ]);
    expect(mealDisplayName(meal({ kind: 'SKIPPED', name: null }))).toBe('Salteada');
  });

  it('titula los días del historial', () => {
    expect(formatHistoryDay(TODAY, TODAY)).toBe('Hoy · lunes 30/11');
    expect(formatHistoryDay('2026-12-01', TODAY)).toBe('Mañana · martes 01/12');
    expect(formatHistoryDay('2026-11-29', TODAY)).toBe('Domingo 29/11');
  });
});

describe('mealMessages', () => {
  it('concuerda el género del turno', () => {
    expect(mealSavedMessage('DINNER', 'Milanesas')).toBe('Cena registrada: Milanesas');
    expect(mealSavedMessage('LUNCH', 'Tarta')).toBe('Almuerzo registrado: Tarta');
    expect(mealSkippedMessage('LUNCH')).toBe('Salteaste el almuerzo. Si fue un error, borralo desde el historial.');
    expect(deleteMealTitle({ date: '2026-11-28', slot: 'DINNER' }, TODAY)).toBe('¿Borrar la cena del sábado 28/11?');
  });
});
