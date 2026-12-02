import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { appDateKey } from '@omni/shared/common';
import { TYPICAL_DISHES, addDaysToIsoDate } from '@omni/shared/meals';
import type { Meal, MealDish, MealLeftover } from '@omni/shared/meals';

import { prisma } from '../../common/db';
import { authHeader } from '../../test/integration/auth';
import { createIntegrationApp } from '../../test/integration/createIntegrationApp';
import { createUser, householdIdOf, linkUsers, toJwtUser } from '../../test/integration/factories';
import { withSavepoint } from '../../test/integration/withSavepoint';

const app = await createIntegrationApp();

type TestUser = Awaited<ReturnType<typeof createUser>>;

function as(user: TestUser) {
  return authHeader(toJwtUser(user));
}

function day(offset: number) {
  return addDaysToIsoDate(appDateKey(), offset);
}

async function addDish(user: TestUser, name: string, slot: 'LUNCH' | 'DINNER' | 'BOTH' = 'BOTH') {
  const res = await request(app).post('/api/meals/dishes').set('Authorization', as(user)).send({ name, slot });
  expect(res.status).toBe(201);
  return res.body as MealDish;
}

async function addMeal(user: TestUser, body: Record<string, unknown>) {
  const res = await request(app).post('/api/meals/entries').set('Authorization', as(user)).send(body);
  expect(res.status).toBe(201);
  return res.body as Meal;
}

async function eat(user: TestUser, dishId: string, offset: number, slot: 'LUNCH' | 'DINNER' = 'DINNER') {
  return addMeal(user, { date: day(offset), slot, kind: 'DISH', dishId });
}

async function suggest(user: TestUser, query: Record<string, string>) {
  return request(app).get('/api/meals/suggestion').query(query).set('Authorization', as(user));
}

describe('meals routes (integration)', () => {
  let ana: TestUser;
  let beto: TestUser;

  beforeEach(async () => {
    ana = await createUser({ username: 'ana', name: 'Ana' });
    beto = await createUser({ username: 'beto', name: 'Beto' });
  });

  it('requires auth', async () => {
    expect((await request(app).get('/api/meals/dishes')).status).toBe(401);
  });

  describe('platos', () => {
    it('lista A-Z con la última vez que se comió y filtra por estado y búsqueda sin tildes', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const albondigas = await addDish(ana, 'Albóndigas con arroz', 'DINNER');
      await eat(ana, guiso.id, -2);
      await request(app).post(`/api/meals/dishes/${albondigas.id}/pause`).set('Authorization', as(ana));

      const all = await request(app).get('/api/meals/dishes').set('Authorization', as(ana));
      expect(all.status).toBe(200);
      expect(all.body.map((d: MealDish) => [d.name, d.lastEatenOn, d.pausedAt !== null])).toEqual([
        ['Albóndigas con arroz', null, true],
        ['Guiso de lentejas', day(-2), false],
      ]);

      const active = await request(app).get('/api/meals/dishes?status=ACTIVE').set('Authorization', as(ana));
      expect(active.body.map((d: MealDish) => d.name)).toEqual(['Guiso de lentejas']);
      const paused = await request(app).get('/api/meals/dishes?status=PAUSED').set('Authorization', as(ana));
      expect(paused.body.map((d: MealDish) => d.name)).toEqual(['Albóndigas con arroz']);
      const search = await request(app).get('/api/meals/dishes?q=ALBONDIGAS').set('Authorization', as(ana));
      expect(search.body.map((d: MealDish) => d.name)).toEqual(['Albóndigas con arroz']);
    });

    it('el nombre es único sin mayúsculas ni tildes, al crear y al renombrar', async () => {
      await addDish(ana, 'Guiso de lentejas');
      const other = await addDish(ana, 'Empanadas');

      const dup = await request(app)
        .post('/api/meals/dishes')
        .set('Authorization', as(ana))
        .send({ name: '  guiso de LENTÉJAS ', slot: 'LUNCH' });
      expect(dup.status).toBe(409);
      expect(dup.body.message).toBe('Ya tienen un plato con ese nombre.');

      const rename = await request(app)
        .patch(`/api/meals/dishes/${other.id}`)
        .set('Authorization', as(ana))
        .send({ name: 'Guiso de Lentejas' });
      expect(rename.status).toBe(409);

      const ok = await request(app)
        .patch(`/api/meals/dishes/${other.id}`)
        .set('Authorization', as(beto))
        .send({ name: 'Empanadas' });
      expect(ok.status).toBe(404);
    });

    it('edita turno y esfuerzo y guarda quién editó', async () => {
      const dish = await addDish(ana, 'Tarta de verdura');
      await linkUsers(ana.id, beto.id);
      const res = await request(app)
        .patch(`/api/meals/dishes/${dish.id}`)
        .set('Authorization', as(beto))
        .send({ slot: 'LUNCH', effort: 'QUICK' });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ slot: 'LUNCH', effort: 'QUICK', createdById: ana.id, updatedById: beto.id });
    });

    it('carga los típicos en lote como «Los dos» y saltea los que ya están', async () => {
      await addDish(ana, 'Empanadas', 'DINNER');
      const res = await request(app)
        .post('/api/meals/dishes/bulk')
        .set('Authorization', as(ana))
        .send({ names: [...TYPICAL_DISHES, 'empanadas', 'Milanesas con puré'] });
      expect(res.status).toBe(201);
      expect(res.body).toHaveLength(TYPICAL_DISHES.length - 1);
      expect(res.body.every((d: MealDish) => d.slot === 'BOTH' && d.effort === null)).toBe(true);
      expect(await prisma.mealDish.count({ where: { householdId: await householdIdOf(ana.id) } })).toBe(12);
    });

    it('borrar el plato borra sus sobras y deja el historial con su nombre', async () => {
      const dish = await addDish(ana, 'Guiso de lentejas');
      const meal = await eat(ana, dish.id, 0);
      await request(app).post(`/api/meals/entries/${meal.id}/leftovers`).set('Authorization', as(ana));

      expect((await request(app).delete(`/api/meals/dishes/${dish.id}`).set('Authorization', as(beto))).status).toBe(
        404
      );
      const res = await request(app).delete(`/api/meals/dishes/${dish.id}`).set('Authorization', as(ana));
      expect(res.status).toBe(204);

      const history = await request(app).get('/api/meals/entries').set('Authorization', as(ana));
      expect(history.body.items[0].meals[0]).toMatchObject({ name: 'Guiso de lentejas', dishId: null, leftover: null });
      expect(await prisma.mealLeftover.count()).toBe(0);
    });
  });

  describe('sugerencia', () => {
    it('sin platos aptos responde NO_DISHES y con todo excluido EXHAUSTED', async () => {
      const lunch = await addDish(ana, 'Ensalada completa', 'LUNCH');
      const paused = await addDish(ana, 'Wok de verduras', 'DINNER');
      await request(app).post(`/api/meals/dishes/${paused.id}/pause`).set('Authorization', as(ana));

      const none = await suggest(ana, { date: day(0), slot: 'DINNER' });
      expect(none.body).toEqual({ suggestion: null, reason: 'NO_DISHES' });

      const exhausted = await suggest(ana, { date: day(0), slot: 'LUNCH', exclude: lunch.id });
      expect(exhausted.body).toEqual({ suggestion: null, reason: 'EXHAUSTED' });
    });

    it('no repite lo de la ventana y comer sobras cuenta como comer el plato', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const tarta = await addDish(ana, 'Tarta de verdura');
      const cooked = await eat(ana, guiso.id, -3);
      const marked = await request(app).post(`/api/meals/entries/${cooked.id}/leftovers`).set('Authorization', as(ana));
      await eat(ana, tarta.id, -6);
      await addMeal(ana, { date: day(-1), slot: 'LUNCH', kind: 'LEFTOVER', leftoverId: marked.body.leftover.id });

      const res = await suggest(ana, { date: day(0), slot: 'DINNER' });
      expect(res.body.suggestion).toMatchObject({ dish: { id: tarta.id }, daysSinceLastEaten: 6, fallback: false });
    });

    it('si la ventana deja todo afuera sugiere el más viejo con fallback', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const tarta = await addDish(ana, 'Tarta de verdura');
      await eat(ana, guiso.id, -1);
      await eat(ana, tarta.id, -2);

      const res = await suggest(ana, { date: day(0), slot: 'DINNER' });
      expect(res.body).toMatchObject({
        suggestion: { dish: { id: tarta.id }, daysSinceLastEaten: 2, fallback: true },
        reason: null,
      });
    });

    it('respeta la ventana del hogar y el exclude', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const tarta = await addDish(ana, 'Tarta de verdura');
      await eat(ana, guiso.id, -2);
      await request(app).put('/api/meals/settings').set('Authorization', as(ana)).send({ repeatWindowDays: 1 });

      const res = await suggest(ana, { date: day(0), slot: 'DINNER', exclude: tarta.id });
      expect(res.body.suggestion).toMatchObject({ dish: { id: guiso.id }, fallback: false });
    });

    it('valida el turno y la fecha', async () => {
      expect((await suggest(ana, { date: day(0), slot: 'BREAKFAST' })).status).toBe(400);
      expect((await suggest(ana, { date: '2026-02-31', slot: 'LUNCH' })).status).toBe(400);
    });
  });

  describe('comidas', () => {
    it('registra cada tipo y lista por días, del más nuevo al más viejo', async () => {
      const dish = await addDish(ana, 'Guiso de lentejas');
      await eat(ana, dish.id, -1, 'LUNCH');
      await addMeal(ana, { date: day(-1), slot: 'DINNER', kind: 'OTHER', name: 'Hamburguesas', isCheat: true });
      await addMeal(ana, { date: day(0), slot: 'LUNCH', kind: 'SKIPPED' });

      const res = await request(app).get('/api/meals/entries').set('Authorization', as(ana));
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ total: 2, page: 1, limit: 10 });
      expect(res.body.items.map((d: { date: string; meals: Meal[] }) => [d.date, d.meals.map(m => m.kind)])).toEqual([
        [day(0), ['SKIPPED']],
        [day(-1), ['DISH', 'OTHER']],
      ]);
      expect(res.body.items[1].meals[1]).toMatchObject({ name: 'Hamburguesas', isCheat: true, createdById: ana.id });
    });

    it('pagina de a 10 días', async () => {
      for (let offset = 0; offset > -11; offset -= 1) {
        await addMeal(ana, { date: day(offset), slot: 'LUNCH', kind: 'SKIPPED' });
      }
      const second = await request(app).get('/api/meals/entries?page=2').set('Authorization', as(ana));
      expect(second.body.total).toBe(11);
      expect(second.body.items.map((d: { date: string }) => d.date)).toEqual([day(-10)]);
    });

    it('la fecha va de 30 días atrás a mañana', async () => {
      await addMeal(ana, { date: day(-30), slot: 'LUNCH', kind: 'SKIPPED' });
      await addMeal(ana, { date: day(1), slot: 'LUNCH', kind: 'SKIPPED' });
      for (const offset of [-31, 2]) {
        const res = await request(app)
          .post('/api/meals/entries')
          .set('Authorization', as(ana))
          .send({ date: day(offset), slot: 'LUNCH', kind: 'SKIPPED' });
        expect(res.status).toBe(400);
      }
    });

    it('un turno ya registrado por la pareja responde 409 con el mensaje del turno', async () => {
      await linkUsers(ana.id, beto.id);
      await addMeal(ana, { date: day(0), slot: 'DINNER', kind: 'SKIPPED' });

      const res = await withSavepoint(() =>
        request(app)
          .post('/api/meals/entries')
          .set('Authorization', as(beto))
          .send({ date: day(0), slot: 'DINNER', kind: 'OTHER', name: 'Pizza' })
      );
      expect(res.status).toBe(409);
      expect(res.body.message).toBe('La cena de hoy ya está registrada.');
    });

    it('un plato de otro hogar responde 404', async () => {
      const dish = await addDish(ana, 'Guiso de lentejas');
      const res = await request(app)
        .post('/api/meals/entries')
        .set('Authorization', as(beto))
        .send({ date: day(0), slot: 'DINNER', kind: 'DISH', dishId: dish.id });
      expect(res.status).toBe(404);
      const del = await request(app)
        .delete(`/api/meals/entries/${(await eat(ana, dish.id, 0)).id}`)
        .set('Authorization', as(beto));
      expect(del.status).toBe(404);
    });

    it('reemplazar cambia lo que se comió y guarda el nombre del plato del momento', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const tarta = await addDish(ana, 'Tarta de verdura');
      const meal = await eat(ana, guiso.id, 0);
      await request(app).post(`/api/meals/entries/${meal.id}/leftovers`).set('Authorization', as(ana));

      const res = await request(app)
        .put(`/api/meals/entries/${meal.id}`)
        .set('Authorization', as(ana))
        .send({ kind: 'DISH', dishId: tarta.id });
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: meal.id, kind: 'DISH', dishId: tarta.id, name: 'Tarta de verdura' });
      expect(res.body.leftover).toBeNull();

      await request(app).patch(`/api/meals/dishes/${tarta.id}`).set('Authorization', as(ana)).send({ name: 'Tarta' });
      const history = await request(app).get('/api/meals/entries').set('Authorization', as(ana));
      expect(history.body.items[0].meals[0].name).toBe('Tarta de verdura');
    });

    it('borrar una comida la saca del historial', async () => {
      const meal = await addMeal(ana, { date: day(0), slot: 'LUNCH', kind: 'SKIPPED' });
      expect((await request(app).delete(`/api/meals/entries/${meal.id}`).set('Authorization', as(ana))).status).toBe(
        204
      );
      expect((await request(app).delete(`/api/meals/entries/${meal.id}`).set('Authorization', as(ana))).status).toBe(
        404
      );
    });
  });

  describe('sobras', () => {
    it('marcar sobras las vence a los 3 días y se listan la que vence primero arriba', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const tarta = await addDish(ana, 'Tarta de verdura');
      const recent = await eat(ana, guiso.id, 0);
      const older = await eat(ana, tarta.id, -1);
      const expired = await eat(ana, tarta.id, -4, 'LUNCH');

      const marked = await request(app).post(`/api/meals/entries/${recent.id}/leftovers`).set('Authorization', as(ana));
      expect(marked.status).toBe(200);
      expect(marked.body.leftover).toMatchObject({ expiresOn: day(3), consumed: false });
      await request(app).post(`/api/meals/entries/${older.id}/leftovers`).set('Authorization', as(ana));
      await request(app).post(`/api/meals/entries/${expired.id}/leftovers`).set('Authorization', as(ana));

      const res = await request(app).get('/api/meals/leftovers').set('Authorization', as(ana));
      expect(res.body.map((l: MealLeftover) => [l.name, l.cookedOn, l.expiresOn])).toEqual([
        ['Tarta de verdura', day(-1), day(2)],
        ['Guiso de lentejas', day(0), day(3)],
      ]);
    });

    it('comerlas las consume, y borrar esa comida las devuelve', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const cooked = await eat(ana, guiso.id, -1);
      const marked = await request(app).post(`/api/meals/entries/${cooked.id}/leftovers`).set('Authorization', as(ana));
      const leftoverId = marked.body.leftover.id as string;

      const leftoverMeal = await addMeal(ana, { date: day(0), slot: 'LUNCH', kind: 'LEFTOVER', leftoverId });
      expect(leftoverMeal).toMatchObject({ kind: 'LEFTOVER', dishId: guiso.id, name: 'Guiso de lentejas' });
      expect((await request(app).get('/api/meals/leftovers').set('Authorization', as(ana))).body).toEqual([]);

      const again = await request(app)
        .post('/api/meals/entries')
        .set('Authorization', as(ana))
        .send({ date: day(0), slot: 'DINNER', kind: 'LEFTOVER', leftoverId });
      expect(again.status).toBe(409);

      await request(app).delete(`/api/meals/entries/${leftoverMeal.id}`).set('Authorization', as(ana));
      const pending = await request(app).get('/api/meals/leftovers').set('Authorization', as(ana));
      expect(pending.body.map((l: MealLeftover) => l.id)).toEqual([leftoverId]);
    });

    it('solo una comida con plato deja sobras y se pueden quitar', async () => {
      const other = await addMeal(ana, { date: day(0), slot: 'LUNCH', kind: 'OTHER', name: 'Pizza' });
      const res = await request(app).post(`/api/meals/entries/${other.id}/leftovers`).set('Authorization', as(ana));
      expect(res.status).toBe(409);

      const dish = await addDish(ana, 'Guiso de lentejas');
      const meal = await eat(ana, dish.id, 0);
      await request(app).post(`/api/meals/entries/${meal.id}/leftovers`).set('Authorization', as(ana));
      const removed = await request(app)
        .delete(`/api/meals/entries/${meal.id}/leftovers`)
        .set('Authorization', as(ana));
      expect(removed.status).toBe(200);
      expect(removed.body.leftover).toBeNull();
    });
  });

  describe('reglas de sobras', () => {
    async function cookWithLeftovers(user: TestUser, dishId: string, offset: number, slot: 'LUNCH' | 'DINNER') {
      const meal = await eat(user, dishId, offset, slot);
      const res = await request(app).post(`/api/meals/entries/${meal.id}/leftovers`).set('Authorization', as(user));
      return { meal, leftoverId: res.body.leftover.id as string, expiresOn: res.body.leftover.expiresOn as string };
    }

    async function eatLeftovers(user: TestUser, leftoverId: string, offset: number, slot: 'LUNCH' | 'DINNER') {
      return request(app)
        .post('/api/meals/entries')
        .set('Authorization', as(user))
        .send({ date: day(offset), slot, kind: 'LEFTOVER', leftoverId });
    }

    it('no se pueden comer antes de cocinarlas ni se listan las de una comida futura', async () => {
      const dish = await addDish(ana, 'Guiso de lentejas');
      const { leftoverId } = await cookWithLeftovers(ana, dish.id, 1, 'LUNCH');

      expect((await request(app).get('/api/meals/leftovers').set('Authorization', as(ana))).body).toEqual([]);
      expect((await eatLeftovers(ana, leftoverId, 0, 'DINNER')).status).toBe(409);
      expect((await eatLeftovers(ana, leftoverId, 1, 'DINNER')).status).toBe(201);
    });

    it('el vencimiento se mide contra la fecha de la comida que las consume', async () => {
      const dish = await addDish(ana, 'Guiso de lentejas');
      const { leftoverId } = await cookWithLeftovers(ana, dish.id, -10, 'DINNER');

      expect((await eatLeftovers(ana, leftoverId, -6, 'LUNCH')).status).toBe(409);
      expect((await eatLeftovers(ana, leftoverId, -7, 'LUNCH')).status).toBe(201);
    });

    it('volver a dejar sobras de unas sobras hereda su vencimiento', async () => {
      const dish = await addDish(ana, 'Guiso de lentejas');
      const first = await cookWithLeftovers(ana, dish.id, -1, 'DINNER');
      const eaten = await eatLeftovers(ana, first.leftoverId, 0, 'LUNCH');

      const again = await request(app)
        .post(`/api/meals/entries/${eaten.body.id}/leftovers`)
        .set('Authorization', as(ana));
      expect(again.body.leftover.expiresOn).toBe(first.expiresOn);
    });

    it('reemplazar libera las sobras que consumía y no deja cambiar el plato si las suyas ya se comieron', async () => {
      const guiso = await addDish(ana, 'Guiso de lentejas');
      const tarta = await addDish(ana, 'Tarta de verdura');
      const cooked = await cookWithLeftovers(ana, guiso.id, -1, 'DINNER');
      const eaten = await eatLeftovers(ana, cooked.leftoverId, 0, 'LUNCH');

      const blocked = await request(app)
        .put(`/api/meals/entries/${cooked.meal.id}`)
        .set('Authorization', as(ana))
        .send({ kind: 'DISH', dishId: tarta.id });
      expect(blocked.status).toBe(409);

      const same = await request(app)
        .put(`/api/meals/entries/${eaten.body.id}`)
        .set('Authorization', as(ana))
        .send({ kind: 'LEFTOVER', leftoverId: cooked.leftoverId });
      expect(same.status).toBe(200);

      const released = await request(app)
        .put(`/api/meals/entries/${eaten.body.id}`)
        .set('Authorization', as(ana))
        .send({ kind: 'SKIPPED' });
      expect(released.status).toBe(200);
      const pending = await request(app).get('/api/meals/leftovers').set('Authorization', as(ana));
      expect(pending.body.map((l: MealLeftover) => l.id)).toEqual([cooked.leftoverId]);
    });
  });

  describe('otra cosa y ajustes', () => {
    it('autocompleta con los textos distintos del hogar, el más reciente primero', async () => {
      await addMeal(ana, { date: day(-3), slot: 'LUNCH', kind: 'OTHER', name: 'pizza' });
      await addMeal(ana, { date: day(-2), slot: 'LUNCH', kind: 'OTHER', name: 'Sushi' });
      await addMeal(ana, { date: day(-1), slot: 'LUNCH', kind: 'OTHER', name: 'Pizza' });
      await addMeal(beto, { date: day(-1), slot: 'LUNCH', kind: 'OTHER', name: 'Tacos' });

      const all = await request(app).get('/api/meals/other-names').set('Authorization', as(ana));
      expect(all.body).toEqual(['Pizza', 'Sushi']);
      const filtered = await request(app).get('/api/meals/other-names?q=su').set('Authorization', as(ana));
      expect(filtered.body).toEqual(['Sushi']);
    });

    it('lee y cambia la ventana entre 1 y 14 días', async () => {
      const initial = await request(app).get('/api/meals/settings').set('Authorization', as(ana));
      expect(initial.body).toEqual({ repeatWindowDays: 4, leftoverDays: 3 });

      const changed = await request(app)
        .put('/api/meals/settings')
        .set('Authorization', as(ana))
        .send({ repeatWindowDays: 7 });
      expect(changed.body).toEqual({ repeatWindowDays: 7, leftoverDays: 3 });
      const bad = await request(app).put('/api/meals/settings').set('Authorization', as(ana)).send({
        repeatWindowDays: 15,
      });
      expect(bad.status).toBe(400);
    });
  });

  describe('hogar compartido', () => {
    async function joinAnaHousehold() {
      const invite = await request(app).post('/api/household/invite').set('Authorization', as(ana));
      const res = await request(app)
        .post('/api/household/invite/accept')
        .set('Authorization', as(beto))
        .send({ code: invite.body.code });
      expect(res.status).toBe(200);
    }

    it('al unirse, los platos repetidos y los turnos que chocan quedan con los del hogar que recibe', async () => {
      const anaGuiso = await addDish(ana, 'Guiso de lentejas');
      await addMeal(ana, { date: day(0), slot: 'DINNER', kind: 'OTHER', name: 'Pizza' });
      await request(app).put('/api/meals/settings').set('Authorization', as(ana)).send({ repeatWindowDays: 6 });

      const betoGuiso = await addDish(beto, 'guiso de lentéjas');
      await addDish(beto, 'Empanadas');
      const betoMeal = await eat(beto, betoGuiso.id, -1);
      await request(app).post(`/api/meals/entries/${betoMeal.id}/leftovers`).set('Authorization', as(beto));
      await eat(beto, betoGuiso.id, 0);
      await request(app).put('/api/meals/settings').set('Authorization', as(beto)).send({ repeatWindowDays: 2 });

      await joinAnaHousehold();

      const dishes = await request(app).get('/api/meals/dishes').set('Authorization', as(beto));
      expect(dishes.body.map((d: MealDish) => d.name)).toEqual(['Empanadas', 'Guiso de lentejas']);
      const history = await request(app).get('/api/meals/entries').set('Authorization', as(beto));
      expect(
        history.body.items.map((d: { date: string; meals: Meal[] }) => [d.date, d.meals.map(m => m.name)])
      ).toEqual([
        [day(0), ['Pizza']],
        [day(-1), ['guiso de lentéjas']],
      ]);
      expect(history.body.items[1].meals[0].dishId).toBe(anaGuiso.id);
      const leftovers = await request(app).get('/api/meals/leftovers').set('Authorization', as(ana));
      expect(leftovers.body.map((l: MealLeftover) => l.dishId)).toEqual([anaGuiso.id]);
      const settings = await request(app).get('/api/meals/settings').set('Authorization', as(beto));
      expect(settings.body.repeatWindowDays).toBe(6);
    });

    it('al desvincularse, quien se va se lleva una copia de catálogo, historial, sobras y ajustes', async () => {
      await linkUsers(ana.id, beto.id);
      const dish = await addDish(ana, 'Guiso de lentejas');
      const cooked = await eat(ana, dish.id, -1);
      const marked = await request(app).post(`/api/meals/entries/${cooked.id}/leftovers`).set('Authorization', as(ana));
      await addMeal(beto, { date: day(0), slot: 'LUNCH', kind: 'LEFTOVER', leftoverId: marked.body.leftover.id });
      await request(app).put('/api/meals/settings').set('Authorization', as(ana)).send({ repeatWindowDays: 9 });

      expect((await request(app).post('/api/household/leave').set('Authorization', as(beto))).status).toBe(200);

      const [anaDishes, betoDishes] = await Promise.all([
        request(app).get('/api/meals/dishes').set('Authorization', as(ana)),
        request(app).get('/api/meals/dishes').set('Authorization', as(beto)),
      ]);
      expect(betoDishes.body.map((d: MealDish) => d.name)).toEqual(['Guiso de lentejas']);
      expect(betoDishes.body[0].id).not.toBe(anaDishes.body[0].id);
      expect(betoDishes.body[0].lastEatenOn).toBe(day(0));

      const betoHistory = await request(app).get('/api/meals/entries').set('Authorization', as(beto));
      const betoMeals = betoHistory.body.items.flatMap((d: { meals: Meal[] }) => d.meals) as Meal[];
      expect(betoMeals.map(m => [m.kind, m.dishId])).toEqual([
        ['LEFTOVER', betoDishes.body[0].id],
        ['DISH', betoDishes.body[0].id],
      ]);
      expect(betoMeals[1]?.leftover).toMatchObject({ consumed: true });
      const settings = await request(app).get('/api/meals/settings').set('Authorization', as(beto));
      expect(settings.body.repeatWindowDays).toBe(9);
      expect(await prisma.mealLeftover.count({ where: { householdId: await householdIdOf(ana.id) } })).toBe(1);
    });
  });
});
