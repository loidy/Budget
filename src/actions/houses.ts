'use server';

import { revalidatePath } from 'next/cache';
import { NEW_HOUSE_ACCOUNT, NEW_HOUSE_LABEL } from '../lib/defaults';
import { fail } from '../i18n/fail';
import { requireHouseAccess, requireHouseOwner, requireUser } from '../lib/auth-guard';
import { newId } from '../lib/ids';
import { newInviteToken } from '../lib/invites';
import { db } from '../lib/prisma';
import * as v from '../lib/validation';

export interface NewHouseInput {
  id: string;
  name: string;
  description: string;
  icon: string;
  defaultAccountId: string;
  defaultLabelId: string;
  defaultAccountName?: string;
  defaultLabelName?: string;
}

/** A new house is never empty: it starts with one account and one label. */
export async function createHouse(input: NewHouseInput): Promise<void> {
  const user = await requireUser();
  const houseId = v.id(input.id, 'id');
  const defaultAccountId = v.id(input.defaultAccountId, 'defaultAccountId');
  const { maxPosition } = await db.orm.public.House.aggregate((aggregate) => ({
    maxPosition: aggregate.max('position'),
  }));

  await db.orm.public.House.create({
    id: houseId,
    name: v.text(input.name, 'name'),
    description: v.optionalText(input.description),
    icon: v.houseIcon(input.icon),
    position: (maxPosition ?? -1) + 1,
    ownerId: user.id,
    accounts: (accounts) =>
      accounts.create({
        id: defaultAccountId,
        ...NEW_HOUSE_ACCOUNT,
        name: v.text(input.defaultAccountName ?? NEW_HOUSE_ACCOUNT.name, 'defaultAccountName'),
      }),
    labels: (labels) =>
      labels.create({
        id: v.id(input.defaultLabelId, 'defaultLabelId'),
        name: v.text(input.defaultLabelName ?? NEW_HOUSE_LABEL.name, 'defaultLabelName'),
        color: NEW_HOUSE_LABEL.color,
        accountId: defaultAccountId,
      }),
  });

  revalidatePath('/');
}

export async function updateHouse(
  houseId: string,
  input: { name: string; description: string; icon: string }
): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseAccess(houseId);

  await db.orm.public.House.whereUnique({ id: scopedHouseId }).updateFirst({
    name: v.text(input.name, 'name'),
    description: v.optionalText(input.description),
    icon: v.houseIcon(input.icon),
  });

  revalidatePath('/');
}

export async function deleteHouse(houseId: string): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseOwner(houseId);

  await db.orm.public.House.whereUnique({ id: scopedHouseId }).deleteFirst();

  revalidatePath('/');
}

export async function shareHouse(houseId: string, email: string): Promise<void> {
  const { user, houseId: scopedHouseId } = await requireHouseOwner(houseId);
  const memberEmail = v.email(email);

  const member = await db.orm.public.User.whereUnique({ email: memberEmail }).select('id').first();

  if (!member) {
    return await fail('userNotFound');
  }

  if (member.id === user.id) {
    return await fail('ownerAlreadyHasAccess');
  }

  await db.orm.public.HouseMember.upsert({
    create: { id: newId('member'), houseId: scopedHouseId, userId: member.id },
    update: {},
    conflictOn: ['houseId', 'userId'],
  });

  revalidatePath('/');
}

export async function unshareHouse(houseId: string, userId: string): Promise<void> {
  const { houseId: scopedHouseId } = await requireHouseOwner(houseId);

  await db.orm.public.HouseMember.where({
    houseId: scopedHouseId,
    userId: v.id(userId, 'userId'),
  }).deleteAll();

  revalidatePath('/');
}

export async function getOrCreateHouseInviteToken(houseId: string): Promise<string> {
  const { houseId: scopedHouseId } = await requireHouseOwner(houseId);

  const existing = await db.orm.public.HouseInvite.whereUnique({ houseId: scopedHouseId })
    .select('token')
    .first();

  if (existing) return existing.token;

  const created = await db.orm.public.HouseInvite.create({
    id: newId('invite'),
    token: newInviteToken(),
    houseId: scopedHouseId,
  });

  return created.token;
}
