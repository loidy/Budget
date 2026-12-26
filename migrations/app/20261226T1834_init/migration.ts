#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3da6728a0c976a9cb472183bcfc92418175699dc2a36f1ddca1d54e6885b05f9/contract';
import endContract from '../../snapshots/3da6728a0c976a9cb472183bcfc92418175699dc2a36f1ddca1d54e6885b05f9/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'BankAccount',
        columns: [
          col('color', 'text', {
            notNull: true,
            default: lit('#2563eb'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('visibility', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CatalogSnapshot',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('validUntil', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CatalogTableView',
        columns: [
          col('accountIds', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('kindIds', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('labelIds', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('sortDir', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sortKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'CatalogTableView_accountIds_elem_not_null_ced9c336',
            sql`array_position("accountIds", NULL) IS NULL`,
          ),
          checkExpression(
            'CatalogTableView_kindIds_elem_not_null_a2d34c8f',
            sql`array_position("kindIds", NULL) IS NULL`,
          ),
          checkExpression(
            'CatalogTableView_labelIds_elem_not_null_e42f774b',
            sql`array_position("labelIds", NULL) IS NULL`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'CustomItem',
        columns: [
          col('accountId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('amount', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('day', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isPaid', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('labelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('monthPlanId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('CustomItem_type_check_ed5a0d5a', sql`"type" IN ('income', 'expense')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Expense',
        columns: [
          col('accountId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('amount', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('day', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('frequency', 'text', {
            notNull: true,
            default: lit('monthly'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('labelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('month', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('snapshotId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sourceItemId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Expense_frequency_check_09333813',
            sql`"frequency" IN ('monthly', 'annual')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'House',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('icon', 'text', {
            notNull: true,
            default: lit('home'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ownerId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'HouseInvite',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'HouseMember',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Income',
        columns: [
          col('accountId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('amount', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('day', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('labelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('snapshotId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sourceItemId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Label',
        columns: [
          col('accountId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('color', 'text', {
            notNull: true,
            default: lit('#8b5cf6'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'MonthPlan',
        columns: [
          col('houseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('monthKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'OpeningBalance',
        columns: [
          col('accountId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('amount', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('monthPlanId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'PlanItemOrder',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('itemId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('monthPlanId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('position', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'PlanOverride',
        columns: [
          col('accountId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('amount', 'numeric(14,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 14, scale: 2 } },
          }),
          col('day', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isPaid', 'bool', { codecRef: { codecId: 'pg/bool@1' } }),
          col('labelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('monthPlanId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('originalItemId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('PlanOverride_type_check_ed5a0d5a', sql`"type" IN ('income', 'expense')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'SettledItem',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('itemId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('monthPlanId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('settled', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'UserInvite',
        columns: [
          col('consumedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdById', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'account',
        columns: [
          col('accessToken', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('accessTokenExpiresAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('accountId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('idToken', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('providerId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('refreshToken', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('refreshTokenExpiresAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('scope', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'session',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expiresAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ipAddress', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userAgent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'user',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('emailVerified', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'verification',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expiresAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('identifier', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('value', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'CatalogSnapshot',
        constraint: 'CatalogSnapshot_houseId_validUntil_key',
        columns: ['houseId', 'validUntil'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'HouseInvite',
        constraint: 'HouseInvite_houseId_key',
        columns: ['houseId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'HouseInvite',
        constraint: 'HouseInvite_token_key',
        columns: ['token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'HouseMember',
        constraint: 'HouseMember_houseId_userId_key',
        columns: ['houseId', 'userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MonthPlan',
        constraint: 'MonthPlan_houseId_monthKey_key',
        columns: ['houseId', 'monthKey'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'OpeningBalance',
        constraint: 'OpeningBalance_monthPlanId_accountId_key',
        columns: ['monthPlanId', 'accountId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'PlanItemOrder',
        constraint: 'PlanItemOrder_monthPlanId_itemId_key',
        columns: ['monthPlanId', 'itemId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'PlanOverride',
        constraint: 'PlanOverride_monthPlanId_originalItemId_key',
        columns: ['monthPlanId', 'originalItemId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'SettledItem',
        constraint: 'SettledItem_monthPlanId_itemId_key',
        columns: ['monthPlanId', 'itemId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'UserInvite',
        constraint: 'UserInvite_token_key',
        columns: ['token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'session',
        constraint: 'session_token_key',
        columns: ['token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'user',
        constraint: 'user_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BankAccount',
        index: 'BankAccount_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CatalogSnapshot',
        index: 'CatalogSnapshot_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CatalogTableView',
        index: 'CatalogTableView_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CatalogTableView',
        index: 'CatalogTableView_houseId_position_idx_52668654',
        columns: ['houseId', 'position'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CustomItem',
        index: 'CustomItem_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CustomItem',
        index: 'CustomItem_labelId_idx_e2585939',
        columns: ['labelId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CustomItem',
        index: 'CustomItem_monthPlanId_idx_fb909b8b',
        columns: ['monthPlanId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Expense',
        index: 'Expense_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Expense',
        index: 'Expense_houseId_frequency_idx_4c789b37',
        columns: ['houseId', 'frequency'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Expense',
        index: 'Expense_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Expense',
        index: 'Expense_houseId_snapshotId_idx_14f5cce0',
        columns: ['houseId', 'snapshotId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Expense',
        index: 'Expense_labelId_idx_e2585939',
        columns: ['labelId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Expense',
        index: 'Expense_snapshotId_idx_e639e2e6',
        columns: ['snapshotId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'House',
        index: 'House_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'House',
        index: 'House_position_idx_82a01784',
        columns: ['position'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HouseMember',
        index: 'HouseMember_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HouseMember',
        index: 'HouseMember_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Income',
        index: 'Income_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Income',
        index: 'Income_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Income',
        index: 'Income_houseId_snapshotId_idx_14f5cce0',
        columns: ['houseId', 'snapshotId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Income',
        index: 'Income_labelId_idx_e2585939',
        columns: ['labelId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Income',
        index: 'Income_snapshotId_idx_e639e2e6',
        columns: ['snapshotId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Label',
        index: 'Label_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Label',
        index: 'Label_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MonthPlan',
        index: 'MonthPlan_houseId_idx_815a5787',
        columns: ['houseId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OpeningBalance',
        index: 'OpeningBalance_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OpeningBalance',
        index: 'OpeningBalance_monthPlanId_idx_fb909b8b',
        columns: ['monthPlanId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlanItemOrder',
        index: 'PlanItemOrder_monthPlanId_idx_fb909b8b',
        columns: ['monthPlanId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlanOverride',
        index: 'PlanOverride_accountId_idx_cbfb3085',
        columns: ['accountId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlanOverride',
        index: 'PlanOverride_labelId_idx_e2585939',
        columns: ['labelId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'PlanOverride',
        index: 'PlanOverride_monthPlanId_idx_fb909b8b',
        columns: ['monthPlanId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SettledItem',
        index: 'SettledItem_monthPlanId_idx_fb909b8b',
        columns: ['monthPlanId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserInvite',
        index: 'UserInvite_createdById_idx_8bf640ed',
        columns: ['createdById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'UserInvite',
        index: 'UserInvite_email_idx_46df9cad',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'account',
        index: 'account_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'session',
        index: 'session_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'verification',
        index: 'verification_identifier_idx_79a0dbb3',
        columns: ['identifier'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BankAccount',
        foreignKey: {
          name: 'BankAccount_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CatalogSnapshot',
        foreignKey: {
          name: 'CatalogSnapshot_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CatalogTableView',
        foreignKey: {
          name: 'CatalogTableView_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CustomItem',
        foreignKey: {
          name: 'CustomItem_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'BankAccount', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CustomItem',
        foreignKey: {
          name: 'CustomItem_labelId_fkey',
          columns: ['labelId'],
          references: { schema: 'public', table: 'Label', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CustomItem',
        foreignKey: {
          name: 'CustomItem_monthPlanId_fkey',
          columns: ['monthPlanId'],
          references: { schema: 'public', table: 'MonthPlan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Expense',
        foreignKey: {
          name: 'Expense_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'BankAccount', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Expense',
        foreignKey: {
          name: 'Expense_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Expense',
        foreignKey: {
          name: 'Expense_labelId_fkey',
          columns: ['labelId'],
          references: { schema: 'public', table: 'Label', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Expense',
        foreignKey: {
          name: 'Expense_snapshotId_fkey',
          columns: ['snapshotId'],
          references: { schema: 'public', table: 'CatalogSnapshot', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'House',
        foreignKey: {
          name: 'House_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HouseInvite',
        foreignKey: {
          name: 'HouseInvite_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HouseMember',
        foreignKey: {
          name: 'HouseMember_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HouseMember',
        foreignKey: {
          name: 'HouseMember_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Income',
        foreignKey: {
          name: 'Income_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'BankAccount', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Income',
        foreignKey: {
          name: 'Income_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Income',
        foreignKey: {
          name: 'Income_labelId_fkey',
          columns: ['labelId'],
          references: { schema: 'public', table: 'Label', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Income',
        foreignKey: {
          name: 'Income_snapshotId_fkey',
          columns: ['snapshotId'],
          references: { schema: 'public', table: 'CatalogSnapshot', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Label',
        foreignKey: {
          name: 'Label_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'BankAccount', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Label',
        foreignKey: {
          name: 'Label_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MonthPlan',
        foreignKey: {
          name: 'MonthPlan_houseId_fkey',
          columns: ['houseId'],
          references: { schema: 'public', table: 'House', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OpeningBalance',
        foreignKey: {
          name: 'OpeningBalance_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'BankAccount', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OpeningBalance',
        foreignKey: {
          name: 'OpeningBalance_monthPlanId_fkey',
          columns: ['monthPlanId'],
          references: { schema: 'public', table: 'MonthPlan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlanItemOrder',
        foreignKey: {
          name: 'PlanItemOrder_monthPlanId_fkey',
          columns: ['monthPlanId'],
          references: { schema: 'public', table: 'MonthPlan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlanOverride',
        foreignKey: {
          name: 'PlanOverride_accountId_fkey',
          columns: ['accountId'],
          references: { schema: 'public', table: 'BankAccount', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlanOverride',
        foreignKey: {
          name: 'PlanOverride_labelId_fkey',
          columns: ['labelId'],
          references: { schema: 'public', table: 'Label', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PlanOverride',
        foreignKey: {
          name: 'PlanOverride_monthPlanId_fkey',
          columns: ['monthPlanId'],
          references: { schema: 'public', table: 'MonthPlan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SettledItem',
        foreignKey: {
          name: 'SettledItem_monthPlanId_fkey',
          columns: ['monthPlanId'],
          references: { schema: 'public', table: 'MonthPlan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'UserInvite',
        foreignKey: {
          name: 'UserInvite_createdById_fkey',
          columns: ['createdById'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'account',
        foreignKey: {
          name: 'account_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'session',
        foreignKey: {
          name: 'session_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
