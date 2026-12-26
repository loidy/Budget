'use server';

import { revalidatePath } from 'next/cache';
import { and } from '@prisma/orm-postgres/orm-client';
import { requireHouseAccess } from '../lib/auth-guard';
import { newId } from '../lib/ids';
import { db, money } from '../lib/prisma';
import type { BudgetItemOverride } from '../types';
import * as v from '../lib/validation';

const ITEM_TYPES = ['income', 'expense'] as const;

/** A month plan row is only created once the month actually deviates from the catalog. */
async function ensureMonthPlan(houseId: string, monthKey: string): Promise<string> {
  const plan = await db.orm.public.MonthPlan.upsert({
    create: { id: newId('plan'), houseId, monthKey },
    update: {},
    conflictOn: ['houseId', 'monthKey'],
  });

  return plan.id;
}

function itemFields(item: BudgetItemOverride) {
  return {
    type: v.enumValue(item.type, ITEM_TYPES, 'type'),
    name: v.text(item.name, 'name'),
    amount: money(v.amount(item.amount)),
    day: v.day(item.day),
    accountId: v.optionalId(item.accountId),
    labelId: v.optionalId(item.labelId),
    notes: v.optionalText(item.notes),
  };
}

export async function setOverride(
  houseId: string,
  monthKey: string,
  override: BudgetItemOverride
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const monthPlanId = await ensureMonthPlan(scopedHouseId, v.monthKey(monthKey));
  const originalItemId = v.id(override.originalItemId, 'originalItemId');
  const fields = itemFields(override);
  const isPaid = override.isPaid ?? null;

  await db.orm.public.PlanOverride.upsert({
    create: {
      id: v.id(override.id, 'id'),
      monthPlanId,
      originalItemId,
      isPaid,
      ...fields,
    },
    update: { isPaid, ...fields },
    conflictOn: ['monthPlanId', 'originalItemId'],
  });

  revalidatePath('/');
}

/** Drops the deviation so the item falls back to its master catalog values. */
export async function clearOverride(
  houseId: string,
  monthKey: string,
  originalItemId: string
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  await db.orm.public.PlanOverride.where((override) =>
    and(
      override.originalItemId.eq(v.id(originalItemId, 'originalItemId')),
      override.monthPlan.some({
        houseId: scopedHouseId,
        monthKey: v.monthKey(monthKey),
      })
    )
  ).deleteAll();

  revalidatePath('/');
}

export async function addCustomItem(
  houseId: string,
  monthKey: string,
  item: BudgetItemOverride
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const monthPlanId = await ensureMonthPlan(scopedHouseId, v.monthKey(monthKey));

  await db.orm.public.CustomItem.create({
    id: v.id(item.id, 'id'),
    monthPlanId,
    isPaid: v.boolean(item.isPaid, false),
    ...itemFields(item),
  });

  revalidatePath('/');
}

export async function updateCustomItem(
  houseId: string,
  monthKey: string,
  item: BudgetItemOverride
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  await db.orm.public.CustomItem.where((row) =>
    and(
      row.id.eq(v.id(item.id, 'id')),
      row.monthPlan.some({
        houseId: scopedHouseId,
        monthKey: v.monthKey(monthKey),
      })
    )
  ).updateAll({ isPaid: v.boolean(item.isPaid, false), ...itemFields(item) });

  revalidatePath('/');
}

export async function deleteCustomItem(
  houseId: string,
  monthKey: string,
  customItemId: string
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  await db.orm.public.CustomItem.where((row) =>
    and(
      row.id.eq(v.id(customItemId, 'customItemId')),
      row.monthPlan.some({
        houseId: scopedHouseId,
        monthKey: v.monthKey(monthKey),
      })
    )
  ).deleteAll();

  revalidatePath('/');
}

/** Marks a catalog or custom item as paid within a single month. */
export async function toggleSettled(
  houseId: string,
  monthKey: string,
  itemId: string,
  settled: boolean
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const monthPlanId = await ensureMonthPlan(scopedHouseId, v.monthKey(monthKey));
  const scopedItemId = v.id(itemId, 'itemId');
  const isSettled = v.boolean(settled, false);

  await db.orm.public.SettledItem.upsert({
    create: { id: newId('settled'), monthPlanId, itemId: scopedItemId, settled: isSettled },
    update: { settled: isSettled },
    conflictOn: ['monthPlanId', 'itemId'],
  });

  revalidatePath('/');
}

/** Saves the canonical month-table order (day is still primary in the resolver). */
export async function reorderPlanItems(
  houseId: string,
  monthKey: string,
  orderedItemIds: string[]
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const monthPlanId = await ensureMonthPlan(scopedHouseId, v.monthKey(monthKey));

  const seen = new Set<string>();
  const rows: { id: string; monthPlanId: string; itemId: string; position: number }[] = [];
  for (const rawId of orderedItemIds) {
    const itemId = v.id(rawId, 'itemId');
    if (seen.has(itemId)) continue;
    seen.add(itemId);
    rows.push({
      id: newId('ord'),
      monthPlanId,
      itemId,
      position: rows.length,
    });
  }

  await db.transaction(async (tx) => {
    await tx.orm.public.PlanItemOrder.where({ monthPlanId }).deleteAll();
    if (rows.length > 0) {
      await tx.orm.public.PlanItemOrder.createAll(rows);
    }
  });

  revalidatePath('/');
}

/** Stores an explicit opening balance, or `null` to fall back to the previous month. */
export async function setOpeningBalance(
  houseId: string,
  monthKey: string,
  accountId: string,
  amount: number | null
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const scopedMonthKey = v.monthKey(monthKey);
  const scopedAccountId = v.id(accountId, 'accountId');

  if (amount === null) {
    await db.orm.public.OpeningBalance.where((row) =>
      and(
        row.accountId.eq(scopedAccountId),
        row.monthPlan.some({
          houseId: scopedHouseId,
          monthKey: scopedMonthKey,
        })
      )
    ).deleteAll();
    revalidatePath('/');
    return;
  }

  const monthPlanId = await ensureMonthPlan(scopedHouseId, scopedMonthKey);

  await db.orm.public.OpeningBalance.upsert({
    create: {
      id: newId('ob'),
      monthPlanId,
      accountId: scopedAccountId,
      amount: money(v.amount(amount)),
    },
    update: { amount: money(v.amount(amount)) },
    conflictOn: ['monthPlanId', 'accountId'],
  });

  revalidatePath('/');
}
