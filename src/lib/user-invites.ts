import { isInviteToken } from './invites';
import { db } from './prisma';

export type OpenUserInvite = {
  name: string;
  email: string;
};

export async function getOpenUserInvite(token: string): Promise<OpenUserInvite | null> {
  if (!isInviteToken(token)) return null;

  return db.orm.public.UserInvite.where({ token, consumedAt: null })
    .select('name', 'email')
    .first();
}
