import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from '../../prisma/contract.d.js';
import contractJson from '../../prisma/contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

type PrismaDb = ReturnType<typeof postgres<Contract>>;

// Next.js clears the module registry on every hot reload, which would otherwise
// open a new connection pool on each edit.
const globalForPrisma = globalThis as unknown as { db?: PrismaDb };

function createPrismaClient(): PrismaDb {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env or start the app through Docker Compose.'
    );
  }

  return postgres<Contract>({
    contract,
    url: connectionString,
  });
}

function getPrismaClient(): PrismaDb {
  globalForPrisma.db ??= createPrismaClient();
  return globalForPrisma.db;
}

/**
 * Connects on first use rather than on import: `next build` loads every route
 * module to read its config, and no database is reachable at image build time.
 */
export const db: PrismaDb = new Proxy({} as PrismaDb, {
  get(_target, property) {
    const client = getPrismaClient();
    const value = Reflect.get(client, property);

    return typeof value === 'function' ? value.bind(client) : value;
  },
});

/** Decimal(14, 2) is read and written as text in Prisma 8. */
export function money(value: number): string {
  return value.toFixed(2);
}

export function moneyNumber(value: string): number {
  return Number(value);
}
