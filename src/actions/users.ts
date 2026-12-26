'use server';

import { and, not, or } from '@prisma/orm-postgres/orm-client';
import { requireHouseOwner, requireUser } from '../lib/auth-guard';
import { fail } from '../i18n/fail';
import { newId } from '../lib/ids';
import { isInvitePlaceholderEmail, newInviteToken } from '../lib/invites';
import { db } from '../lib/prisma';
import * as v from '../lib/validation';

export type ListedUser = {
  id: string;
  name: string;
  email: string;
};

export type PendingUserInvite = {
  id: string;
  name: string;
  email: string;
  token: string;
};

function likeContains(value: string): string {
  return `%${value.replace(/[\\%_]/g, '\\$&')}%`;
}

function listedUsers() {
  return db.orm.public.User.where((user) =>
    not(and(user.email.like('invite-%'), user.email.like('%@example.com')))
  )
    .select('id', 'name', 'email')
    .orderBy([(user) => user.name.asc(), (user) => user.email.asc()]);
}

export async function listUsers(): Promise<ListedUser[]> {
  await requireUser();
  return listedUsers().all();
}

export async function searchSharableUsers(houseId: string, query: string): Promise<ListedUser[]> {
  const { user, houseId: scopedHouseId } = await requireHouseOwner(houseId);
  const needle = query.trim();
  if (needle.length < 2) return [];

  const house = await db.orm.public.House.whereUnique({ id: scopedHouseId })
    .include('members', (members) => members.select('userId'))
    .select('ownerId')
    .first();

  if (!house) return [];

  const excludedIds = [house.ownerId, user.id, ...house.members.map((member) => member.userId)];
  const pattern = likeContains(needle);

  return listedUsers()
    .where((row) => row.id.notIn(excludedIds))
    .where((row) => or(row.name.ilike(pattern), row.email.ilike(pattern)))
    .limit(8)
    .all();
}

export async function listPendingUserInvites(): Promise<PendingUserInvite[]> {
  const user = await requireUser();

  return db.orm.public.UserInvite.where({ createdById: user.id, consumedAt: null })
    .select('id', 'name', 'email', 'token')
    .orderBy((invite) => invite.createdAt.desc())
    .all();
}

/** Creates an account-only invite. Does not grant access to any house. */
export async function createUserInvite(input: {
  name: string;
  email: string;
}): Promise<PendingUserInvite> {
  const user = await requireUser();
  const name = v.text(input.name, 'name');

  let email: string;
  try {
    email = v.email(input.email);
  } catch {
    return await fail('invalidEmail');
  }

  if (isInvitePlaceholderEmail(email)) {
    return await fail('realEmailRequired');
  }

  const existingUser = await db.orm.public.User.whereUnique({ email }).select('id').first();

  if (existingUser) {
    return await fail('emailTaken');
  }

  const pending = await db.orm.public.UserInvite.where({ email, consumedAt: null })
    .select('id', 'createdById')
    .first();

  const token = newInviteToken();

  if (pending) {
    if (pending.createdById !== user.id) {
      return await fail('pendingInviteExists');
    }

    const updated = await db.orm.public.UserInvite.whereUnique({ id: pending.id })
      .select('id', 'name', 'email', 'token')
      .updateFirst({ name, token });

    if (!updated) {
      return await fail('pendingInviteExists');
    }

    return updated;
  }

  const created = await db.orm.public.UserInvite.create({
    id: newId('uinvite'),
    token,
    name,
    email,
    createdById: user.id,
  });

  return {
    id: created.id,
    name: created.name,
    email: created.email,
    token: created.token,
  };
}
