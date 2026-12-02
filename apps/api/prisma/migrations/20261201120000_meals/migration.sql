-- CreateEnum
CREATE TYPE "MealSlot" AS ENUM ('LUNCH', 'DINNER');

-- CreateEnum
CREATE TYPE "MealDishSlot" AS ENUM ('LUNCH', 'DINNER', 'BOTH');

-- CreateEnum
CREATE TYPE "MealDishEffort" AS ENUM ('QUICK', 'ELABORATE');

-- CreateEnum
CREATE TYPE "MealKind" AS ENUM ('DISH', 'LEFTOVER', 'OTHER', 'SKIPPED');

-- CreateTable
CREATE TABLE "MealDish" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,
    "name" TEXT NOT NULL,
    "nameNormalized" TEXT NOT NULL,
    "slot" "MealDishSlot" NOT NULL,
    "effort" "MealDishEffort",
    "pausedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MealDish_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Meal" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,
    "date" DATE NOT NULL,
    "slot" "MealSlot" NOT NULL,
    "kind" "MealKind" NOT NULL,
    "dishId" TEXT,
    "name" TEXT,
    "isCheat" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Meal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealLeftover" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "dishId" TEXT NOT NULL,
    "sourceMealId" TEXT NOT NULL,
    "consumedByMealId" TEXT,
    "expiresOn" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MealLeftover_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealSettings" (
    "householdId" TEXT NOT NULL,
    "repeatWindowDays" INTEGER NOT NULL DEFAULT 4,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MealSettings_pkey" PRIMARY KEY ("householdId")
);

-- CreateIndex
CREATE UNIQUE INDEX "MealDish_householdId_nameNormalized_key" ON "MealDish"("householdId", "nameNormalized");

-- CreateIndex
CREATE INDEX "Meal_householdId_dishId_idx" ON "Meal"("householdId", "dishId");

-- CreateIndex
CREATE UNIQUE INDEX "Meal_householdId_date_slot_key" ON "Meal"("householdId", "date", "slot");

-- CreateIndex
CREATE UNIQUE INDEX "MealLeftover_sourceMealId_key" ON "MealLeftover"("sourceMealId");

-- CreateIndex
CREATE UNIQUE INDEX "MealLeftover_consumedByMealId_key" ON "MealLeftover"("consumedByMealId");

-- CreateIndex
CREATE INDEX "MealLeftover_householdId_expiresOn_idx" ON "MealLeftover"("householdId", "expiresOn");

-- CreateIndex
CREATE INDEX "MealLeftover_dishId_idx" ON "MealLeftover"("dishId");

-- AddForeignKey
ALTER TABLE "MealDish" ADD CONSTRAINT "MealDish_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealDish" ADD CONSTRAINT "MealDish_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealDish" ADD CONSTRAINT "MealDish_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meal" ADD CONSTRAINT "Meal_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meal" ADD CONSTRAINT "Meal_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meal" ADD CONSTRAINT "Meal_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meal" ADD CONSTRAINT "Meal_dishId_fkey" FOREIGN KEY ("dishId") REFERENCES "MealDish"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealLeftover" ADD CONSTRAINT "MealLeftover_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealLeftover" ADD CONSTRAINT "MealLeftover_dishId_fkey" FOREIGN KEY ("dishId") REFERENCES "MealDish"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealLeftover" ADD CONSTRAINT "MealLeftover_sourceMealId_fkey" FOREIGN KEY ("sourceMealId") REFERENCES "Meal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealLeftover" ADD CONSTRAINT "MealLeftover_consumedByMealId_fkey" FOREIGN KEY ("consumedByMealId") REFERENCES "Meal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealSettings" ADD CONSTRAINT "MealSettings_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

