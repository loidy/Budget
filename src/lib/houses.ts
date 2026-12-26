import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import { or } from '@prisma/orm-postgres/orm-client';
import { db, moneyNumber } from './prisma';
import type {
  BankAccount,
  BudgetItemOverride,
  CatalogSnapshot,
  ExpenseItem,
  House,
  IncomeItem,
  ItemLabel,
  MonthBudgetPlan,
} from '../types';
import { catalogViewFromRecord } from './catalogView';

function housesQuery(userId: string) {
  return db.orm.public.House.where((house) =>
    or(house.ownerId.eq(userId), house.members.some({ userId }))
  )
    .include('accounts', (accounts) =>
      accounts.orderBy([(account) => account.position.asc(), (account) => account.name.asc()])
    )
    .include('labels', (labels) =>
      labels.orderBy([(label) => label.position.asc(), (label) => label.name.asc()])
    )
    .include('incomes', (incomes) =>
      incomes
        .where({ snapshotId: null })
        .orderBy([(income) => income.position.asc(), (income) => income.day.asc()])
    )
    .include('expenses', (expenses) =>
      expenses
        .where({ snapshotId: null })
        .orderBy([(expense) => expense.position.asc(), (expense) => expense.day.asc()])
    )
    .include('catalogSnapshots', (snapshots) =>
      snapshots
        .include('incomes', (incomes) =>
          incomes.orderBy([(income) => income.position.asc(), (income) => income.day.asc()])
        )
        .include('expenses', (expenses) =>
          expenses.orderBy([(expense) => expense.position.asc(), (expense) => expense.day.asc()])
        )
        .orderBy((snapshot) => snapshot.validUntil.asc())
    )
    .include('monthPlans', (plans) =>
      plans
        .include('overrides')
        .include('customItems')
        .include('settledItems')
        .include('itemOrders', (orders) => orders.orderBy((order) => order.position.asc()))
        .include('openingBalances')
    )
    .include('members', (members) =>
      members
        .include('user', (user) => user.select('id', 'name', 'email'))
        .orderBy((member) => member.createdAt.asc())
    )
    .include('catalogTableViews', (views) =>
      views.orderBy([(view) => view.position.asc(), (view) => view.createdAt.asc()])
    )
    .orderBy([(house) => house.position.asc(), (house) => house.createdAt.asc()]);
}

type HouseRecord = ResultType<ReturnType<typeof housesQuery>>;
type MonthPlanRecord = HouseRecord['monthPlans'][number];

function orUndefined<T>(value: T | null): T | undefined {
  return value ?? undefined;
}

function toAccount(record: HouseRecord['accounts'][number]): BankAccount {
  const visibility = record.visibility === 1 || record.visibility === 2 ? record.visibility : 0;
  return {
    id: record.id,
    name: record.name,
    color: record.color,
    visibility,
  };
}

function toLabel(record: HouseRecord['labels'][number]): ItemLabel {
  return {
    id: record.id,
    name: record.name,
    color: record.color,
    accountId: record.accountId,
  };
}

function toIncome(record: HouseRecord['incomes'][number]): IncomeItem {
  return {
    id: record.id,
    name: record.name,
    amount: moneyNumber(record.amount),
    day: record.day,
    labelId: record.labelId,
    accountId: record.accountId,
    notes: orUndefined(record.notes),
    isActive: record.isActive,
    position: record.position,
    sourceItemId: record.sourceItemId,
  };
}

function toExpense(record: HouseRecord['expenses'][number]): ExpenseItem {
  return {
    id: record.id,
    name: record.name,
    amount: moneyNumber(record.amount),
    day: record.day,
    frequency: record.frequency,
    month: orUndefined(record.month),
    labelId: record.labelId,
    accountId: record.accountId,
    notes: orUndefined(record.notes),
    isActive: record.isActive,
    position: record.position,
    sourceItemId: record.sourceItemId,
  };
}

function toCatalogSnapshot(
  record: HouseRecord['catalogSnapshots'][number]
): CatalogSnapshot {
  return {
    id: record.id,
    validUntil: record.validUntil,
    createdAt: record.createdAt.toISOString(),
    incomes: record.incomes.map(toIncome),
    expenses: record.expenses.map(toExpense),
  };
}

function toOverride(record: MonthPlanRecord['overrides'][number]): BudgetItemOverride {
  return {
    id: record.id,
    originalItemId: record.originalItemId,
    isCustom: false,
    type: record.type,
    name: record.name,
    amount: moneyNumber(record.amount),
    day: record.day,
    accountId: record.accountId ?? '',
    labelId: record.labelId,
    isPaid: orUndefined(record.isPaid),
    notes: orUndefined(record.notes),
  };
}

function toCustomItem(record: MonthPlanRecord['customItems'][number]): BudgetItemOverride {
  return {
    id: record.id,
    isCustom: true,
    type: record.type,
    name: record.name,
    amount: moneyNumber(record.amount),
    day: record.day,
    accountId: record.accountId ?? '',
    labelId: record.labelId,
    isPaid: record.isPaid,
    notes: orUndefined(record.notes),
  };
}

function toMonthPlan(record: MonthPlanRecord): MonthBudgetPlan {
  const overrides: Record<string, BudgetItemOverride> = {};
  for (const override of record.overrides) {
    overrides[override.originalItemId] = toOverride(override);
  }

  const settledItemIds: Record<string, boolean> = {};
  for (const settled of record.settledItems) {
    settledItemIds[settled.itemId] = settled.settled;
  }

  const itemPositions: Record<string, number> = {};
  for (const order of record.itemOrders) {
    itemPositions[order.itemId] = order.position;
  }

  const openingBalances: Record<string, number> = {};
  for (const opening of record.openingBalances) {
    openingBalances[opening.accountId] = moneyNumber(opening.amount);
  }

  return {
    monthKey: record.monthKey,
    overrides,
    customItems: record.customItems.map(toCustomItem),
    settledItemIds,
    itemPositions,
    openingBalances,
  };
}

export function toHouse(record: HouseRecord, userId: string): House {
  const monthlyPlans: Record<string, MonthBudgetPlan> = {};
  for (const plan of record.monthPlans) {
    monthlyPlans[plan.monthKey] = toMonthPlan(plan);
  }

  return {
    id: record.id,
    name: record.name,
    description: orUndefined(record.description),
    icon: record.icon,
    role: record.ownerId === userId ? 'owner' : 'member',
    members: record.members.flatMap((member) =>
      member.user
        ? [
            {
              userId: member.user.id,
              name: member.user.name,
              email: member.user.email,
            },
          ]
        : []
    ),
    accounts: record.accounts.map(toAccount),
    labels: record.labels.map(toLabel),
    incomes: record.incomes.map(toIncome),
    expenses: record.expenses.map(toExpense),
    monthlyPlans,
    catalogSnapshots: record.catalogSnapshots.map(toCatalogSnapshot),
    catalogTableViews: record.catalogTableViews.map((view) => ({
      id: view.id,
      name: view.name,
      position: view.position,
      view: catalogViewFromRecord(view),
    })),
  };
}

/** Loads houses the user owns or has been shared, shaped like the UI `House` type. */
export async function getHouses(userId: string): Promise<House[]> {
  const records = await housesQuery(userId).all();
  return records.map((record) => toHouse(record, userId));
}
