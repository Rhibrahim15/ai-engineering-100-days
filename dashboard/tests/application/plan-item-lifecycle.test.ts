
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  accountId,
  membershipId,
  planItemId,
  workspaceId,
} from '../../src/domain/models/ids.ts'

import { parseUtcTimestamp } from '../../src/domain/models/workspace.ts'
import { parsePlanItem } from '../../src/domain/validation/plan-item-validation.ts'

import {
  startPlanItem,
  completePlanItem,
  cancelPlanItem,
} from '../../src/application/use-cases/plan-item-actions.ts'

import type { Clock } from '../../src/application/ports/clock.ts'
import type {
  WorkspaceRepositories,
  UnitOfWork,
} from '../../src/application/ports/workspace-access.ts'

import type { PlanItem } from '../../src/domain/models/plan-item.ts'

const account = accountId('account-001')
const workspace = workspaceId('workspace-001')
const itemId = planItemId('plan-001')

const timestamp = parseUtcTimestamp(
  '2026-12-03T08:00:00.000Z',
)

const later = parseUtcTimestamp(
  '2026-12-03T09:00:00.000Z',
)

const context = {
  principal: { accountId: account },
  correlationId: 'lifecycle-test',
}

const item = parsePlanItem({
  id: itemId,
  workspaceId: workspace,
  createdByAccountId: account,
  title: 'Study TypeScript',
  description: null,
  status: 'planned',
  dueAt: null,
  completedAt: null,
  createdAt: timestamp,
  updatedAt: timestamp,
})

const clock: Clock = {
  now: () => later,
}

interface TestOptions {
  role?: 'owner' | 'admin' | 'member'
  accessAllowed?: boolean
  conflict?: boolean
}

function createUnitOfWork(
  currentItem: PlanItem = item,
  options: TestOptions = {},
): UnitOfWork {
  const role = options.role ?? 'owner'

  // Members and administrators belong to a workspace
  // whose owner is a separate account.
  const workspaceOwner =
    role === 'owner'
      ? account
      : accountId('account-owner')

  const repositories: WorkspaceRepositories = {
    workspaceAccess: {
      findForAccount: async () => {
        if (options.accessAllowed === false) {
          return null
        }

        return {
          workspace: {
            id: workspace,
            ownerAccountId: workspaceOwner,
            name: 'Test workspace',
            status: 'active',
            createdAt: timestamp,
            updatedAt: timestamp,
          },
          membership: {
            id: membershipId('membership-001'),
            workspaceId: workspace,
            accountId: account,
            role,
            status: 'active',
            createdAt: timestamp,
          },
        }
      },
    },

    planItems: {
      create: async () => currentItem,

      listForWorkspace: async () => [currentItem],

      findByIdForWorkspace: async ({
        workspaceId,
        planItemId,
      }) => {
        if (
          currentItem.workspaceId !== workspaceId ||
          currentItem.id !== planItemId
        ) {
          return null
        }

        return currentItem
      },

      updateIfUnchanged: async ({
        workspaceId,
        planItemId,
        expectedUpdatedAt,
        nextItem,
      }) => {
        if (
          currentItem.workspaceId !== workspaceId ||
          currentItem.id !== planItemId
        ) {
          return {
            updated: false,
            reason: 'not_found',
          }
        }

        if (
          options.conflict ||
          currentItem.updatedAt !== expectedUpdatedAt
        ) {
          return {
            updated: false,
            reason: 'conflict',
          }
        }

        return {
          updated: true,
          item: nextItem,
        }
      },
    },
  }

  return {
    execute: async (operation) => operation(repositories),
  }
}

test('starts a planned item', async () => {
  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(),
    clock,
  )

  assert.equal(result.updated, true)

  if (result.updated) {
    assert.equal(result.item.status, 'in_progress')
    assert.equal(result.item.updatedAt, later)
  }
})

test('completes an in-progress item with server time', async () => {
  const inProgress: PlanItem = {
    ...item,
    status: 'in_progress',
  }

  const result = await completePlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(inProgress),
    clock,
  )

  assert.equal(result.updated, true)

  if (result.updated) {
    assert.equal(result.item.status, 'completed')
    assert.equal(result.item.completedAt, later)
  }
})

test('rejects completing a planned item', async () => {
  const result = await completePlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(),
    clock,
  )

  assert.deepEqual(result, {
    updated: false,
    reason: 'invalid_transition',
  })
})

test('cancels a planned item', async () => {
  const result = await cancelPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(),
    clock,
  )

  assert.equal(result.updated, true)

  if (result.updated) {
    assert.equal(result.item.status, 'cancelled')
  }
})

test('rejects a stale update version', async () => {
  const staleVersion = parseUtcTimestamp(
    '2026-12-03T07:30:00.000Z',
  )

  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    staleVersion,
    createUnitOfWork(),
    clock,
  )

  assert.deepEqual(result, {
    updated: false,
    reason: 'conflict',
  })
})

test('rejects repository concurrency conflicts', async () => {
  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(item, { conflict: true }),
    clock,
  )

  assert.deepEqual(result, {
    updated: false,
    reason: 'conflict',
  })
})

test('denies a member from managing another account item', async () => {
  const otherAccountItem: PlanItem = {
    ...item,
    createdByAccountId: accountId('account-other'),
  }

  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(otherAccountItem, {
      role: 'member',
    }),
    clock,
  )

  assert.deepEqual(result, {
    updated: false,
    reason: 'forbidden',
  })
})

test('allows a member to manage their own item', async () => {
  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(item, {
      role: 'member',
    }),
    clock,
  )

  assert.equal(result.updated, true)

  if (result.updated) {
    assert.equal(result.item.status, 'in_progress')
    assert.equal(result.item.createdByAccountId, account)
  }
})

test('allows an administrator to manage another account item', async () => {
  const otherAccountItem: PlanItem = {
    ...item,
    createdByAccountId: accountId('account-other'),
  }

  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(otherAccountItem, {
      role: 'admin',
    }),
    clock,
  )

  assert.equal(result.updated, true)
})

test('denies mutation when workspace access is missing', async () => {
  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    timestamp,
    createUnitOfWork(item, {
      accessAllowed: false,
    }),
    clock,
  )

  assert.deepEqual(result, {
    updated: false,
    reason: 'not_authorized',
  })
})

test('rejects invalid timestamps supplied as concurrency tokens', async () => {
  const result = await startPlanItem(
    context,
    workspace,
    itemId,
    'not-a-timestamp',
    createUnitOfWork(),
    clock,
  )

  assert.deepEqual(result, {
    updated: false,
    reason: 'invalid_input',
  })
})
