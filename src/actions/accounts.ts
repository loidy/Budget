'use server';

import { revalidatePath } from 'next/cache';
import { and } from '@prisma/orm-postgres/orm-client';
import { errorText } from '../i18n/fail';
import { requireHouseAccess } from '../lib/auth-guard';
import { db } from '../lib/prisma';
import type { BankAccount, ItemLabel } from '../types';
import * as v from '../lib/validation';

function accountFields(account: BankAccount) {
  return {
    name: v.text(account.name, 'name'),
    color: v.text(account.color, 'color', 32),
    visibility: v.visibilityLevel(account.visibility),
  };
}

async function requireHouseAccount(houseId: string, accountId: string): Promise<string> {
  const scopedAccountId = v.id(accountId, 'accountId');
  const account = await db.orm.public.BankAccount.where({
    id: scopedAccountId,
    houseId,
  })
    .select('id')
    .first();

  if (!account) {
    throw new v.ValidationError(await errorText('accountNotInHouse'));
  }

  return scopedAccountId;
}

export async function createAccount(houseId: string, account: BankAccount): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const { maxPosition } = await db.orm.public.BankAccount.where({ houseId: scopedHouseId }).aggregate(
    (aggregate) => ({
      maxPosition: aggregate.max('position'),
    })
  );

  await db.orm.public.BankAccount.create({
    id: v.id(account.id, 'id'),
    houseId: scopedHouseId,
    position: (maxPosition ?? -1) + 1,
    ...accountFields(account),
  });

  revalidatePath('/');
}

export async function updateAccount(houseId: string, account: BankAccount): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  await db.orm.public.BankAccount.where({
    id: v.id(account.id, 'id'),
    houseId: scopedHouseId,
  }).updateAll(accountFields(account));

  revalidatePath('/');
}

/**
 * Deleting an account moves items onto the first remaining account. Labels
 * belong to the account, so they are removed with it.
 */
export async function deleteAccount(houseId: string, accountId: string): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const scopedAccountId = v.id(accountId, 'accountId');

  const fallback = await db.orm.public.BankAccount.where({ houseId: scopedHouseId })
    .where((account) => account.id.neq(scopedAccountId))
    .orderBy([(account) => account.position.asc(), (account) => account.name.asc()])
    .select('id')
    .first();

  const nextAccountId = fallback?.id ?? null;

  await db.transaction(async (tx) => {
    await tx.orm.public.Income.where({
      houseId: scopedHouseId,
      accountId: scopedAccountId,
    }).updateAll({ accountId: nextAccountId });
    await tx.orm.public.Expense.where({
      houseId: scopedHouseId,
      accountId: scopedAccountId,
    }).updateAll({ accountId: nextAccountId });
    await tx.orm.public.PlanOverride.where((override) =>
      and(override.accountId.eq(scopedAccountId), override.monthPlan.some({ houseId: scopedHouseId }))
    ).updateAll({ accountId: nextAccountId });
    await tx.orm.public.CustomItem.where((item) =>
      and(item.accountId.eq(scopedAccountId), item.monthPlan.some({ houseId: scopedHouseId }))
    ).updateAll({ accountId: nextAccountId });
    await tx.orm.public.BankAccount.where({
      id: scopedAccountId,
      houseId: scopedHouseId,
    }).deleteAll();
  });

  revalidatePath('/');
}

export async function createLabel(houseId: string, label: ItemLabel): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const accountId = await requireHouseAccount(scopedHouseId, label.accountId);
  const { maxPosition } = await db.orm.public.Label.where({ houseId: scopedHouseId }).aggregate(
    (aggregate) => ({
      maxPosition: aggregate.max('position'),
    })
  );

  await db.orm.public.Label.create({
    id: v.id(label.id, 'id'),
    houseId: scopedHouseId,
    name: v.text(label.name, 'name'),
    color: v.text(label.color, 'color', 32),
    accountId,
    position: (maxPosition ?? -1) + 1,
  });

  revalidatePath('/');
}

export async function updateLabel(houseId: string, label: ItemLabel): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  const accountId = await requireHouseAccount(scopedHouseId, label.accountId);

  await db.orm.public.Label.where({
    id: v.id(label.id, 'id'),
    houseId: scopedHouseId,
  }).updateAll({
    name: v.text(label.name, 'name'),
    color: v.text(label.color, 'color', 32),
    accountId,
  });

  revalidatePath('/');
}

/** Items keep their own account; the schema nulls their `labelId` on delete. */
export async function deleteLabel(houseId: string, labelId: string): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);
  await db.orm.public.Label.where({
    id: v.id(labelId, 'labelId'),
    houseId: scopedHouseId,
  }).deleteAll();

  revalidatePath('/');
}
