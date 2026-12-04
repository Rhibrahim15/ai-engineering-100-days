
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  accountId,
  workspaceId,
} from '../../src/domain/models/ids.ts'

import type { PlanItem } from '../../src/domain/models/plan-item.ts'
import type {
  WorkspaceRepositories,
  UnitOfWork,
} from '../../src/application/ports/workspace-access.ts'

import { parsePlanItem } from '../../src/domain/validation/plan-item-validation.ts'
import {
  parseWorkspace,
  parseWorkspaceMembership,
} from '../../src/domain/validation/workspace-validation.ts'

import { createPlanItem } from '../../src/application/use-cases/create-plan-item.ts'
import { listPlanItems } from '../../src/application/use-cases/list-plan-items.ts'

const account = accountId('account-001')
const workspace = workspaceId('workspace-001')

const context = {
  principal: { accountId: account },
  correlationId: 'test-correlation-001',
}

const fixedTimestamp = '2026-12-02T08:00:00.000Z'

const workspaceRecord = parseWorkspace({
  id: workspace,
  ownerAccountId: account,
  name: 'My Workspace',
  status: 'active',
  createdAt: fixedTimestamp,
  updatedAt: fixedTimestamp,
})

const membershipRecord = parseWorkspaceMembership({
  id: 'membership-001',
  workspaceId: workspace,
  accountId: account,
  role: 'owner',
  status: 'active',
  createdAt: fixedTimestamp,
})

const storedItem = parsePlanItem({
  id: 'plan-001',
  workspaceId: workspace,
  createdByAccountId: account,
  title: 'Study TypeScript',
  description: null,
  status: 'planned',
  dueAt: null,
  completedAt: null,
  createdAt: fixedTimestamp,
  updatedAt: fixedTimestamp,
})

interface TestOptions {
  accessAllowed?: boolean
  authorizationWorkspaceId?: string
  authorizationAccountId?: string
  role?: 'owner' | 'admin' | 'member'
  createdItemWorkspaceId?: string
  createdItemAccountId?: string
  items?: readonly PlanItem[]
  returnWrongWorkspaceItem?: boolean
  item?: PlanItem
  forceConflict?: boolean
}

function createTestUnitOfWork(options: TestOptions = {}) {
  const created: PlanItem[] = []
  const updated: PlanItem[] = []

  let currentItem = options.item ?? storedItem

  const repositories: WorkspaceRepositories = {
    workspaceAccess: {
      findForAccount: async () => {
        if (options.accessAllowed === false) return null

        const authorizedWorkspaceId = workspaceId(
          options.authorizationWorkspaceId ?? workspace,
        )

        return {
          workspace: {
            ...workspaceRecord,
            id: authorizedWorkspaceId,
          },
          membership: {
            ...membershipRecord,
            workspaceId: authorizedWorkspaceId,
            accountId: accountId(
              options.authorizationAccountId ?? account,
            ),
            role: options.role ?? membershipRecord.role,
          },
        }
      },
    },

    planItems: {
      create: async (input) => {
        const item = parsePlanItem({
          ...input,
          id: `plan-${created.length + 1}`,
          workspaceId:
            options.createdItemWorkspaceId ?? input.workspaceId,
          createdByAccountId:
            options.createdItemAccountId ?? input.createdByAccountId,
          status: 'planned',
          completedAt: null,
          createdAt: fixedTimestamp,
          updatedAt: fixedTimestamp,
        })

        created.push(item)
        return item
      },

      listForWorkspace: async (workspaceId) => {
        if (options.returnWrongWorkspaceItem) {
          return [
            parsePlanItem({
              ...storedItem,
              workspaceId: 'workspace-other',
            }),
          ]
        }

        return (options.items ?? []).filter(
          (item) => item.workspaceId === workspaceId,
        )
      },

      findByIdForWorkspace: async (query) => {
        if (
          currentItem.id !== query.planItemId ||
          currentItem.workspaceId !== query.workspaceId
        ) {
          return null
        }

        return currentItem
      },

      updateIfUnchanged: async (input) => {
        if (options.forceConflict) {
          return { updated: false, reason: 'conflict' }
        }

        if (
          currentItem.id !== input.planItemId ||
          currentItem.workspaceId !== input.workspaceId
        ) {
          return { updated: false, reason: 'not_found' }
        }

        if (currentItem.updatedAt !== input.expectedUpdatedAt) {
          return { updated: false, reason: 'conflict' }
        }

        currentItem = input.changes
        updated.push(currentItem)

        return {
          updated: true,
          item: currentItem,
        }
      },
    },
  }

  const unitOfWork: UnitOfWork = {
    execute: async (operation) => operation(repositories),
  }

  return {
    unitOfWork,
    created,
    updated,
    repositories,
  }
}

test('creates a PlanItem using the authenticated account', async () => {
  const { unitOfWork, created } = createTestUnitOfWork()

  const result = await createPlanItem(
    context,
    workspace,
    { title: 'Learn database design' },
    unitOfWork,
  )

  assert.equal(result.created, true)
  assert.equal(created.length, 1)
  assert.equal(created[0].createdByAccountId, account)
  assert.equal(created[0].workspaceId, workspace)
})

test('normalizes the title and description', async () => {
  const { unitOfWork, created } = createTestUnitOfWork()

  await createPlanItem(
    context,
    workspace,
    {
      title: '  Learn Go  ',
      description: '  Study interfaces  ',
    },
    unitOfWork,
  )

  assert.equal(created[0].title, 'Learn Go')
  assert.equal(created[0].description, 'Study interfaces')
})

test('rejects an invalid title', async () => {
  const { unitOfWork, created } = createTestUnitOfWork()

  const result = await createPlanItem(
    context,
    workspace,
    { title: 'AB' },
    unitOfWork,
  )

  assert.deepEqual(result, {
    created: false,
    reason: 'invalid_input',
  })

  assert.equal(created.length, 0)
})

test('rejects an invalid due date', async () => {
  const { unitOfWork } = createTestUnitOfWork()

  const result = await createPlanItem(
    context,
    workspace,
    { title: 'Study Go', dueAt: 'not-a-date' },
    unitOfWork,
  )

  assert.deepEqual(result, {
    created: false,
    reason: 'invalid_input',
  })
})

test('rejects creation when execution context is missing', async () => {
  const { unitOfWork, created } = createTestUnitOfWork()

  const result = await createPlanItem(
    null,
    workspace,
    { title: 'Study Go' },
    unitOfWork,
  )

  assert.deepEqual(result, {
    created: false,
    reason: 'unauthenticated',
  })

  assert.equal(created.length, 0)
})

test('rejects creation when workspace access is denied', async () => {
  const { unitOfWork, created } = createTestUnitOfWork({
    accessAllowed: false,
  })

  const result = await createPlanItem(
    context,
    workspace,
    { title: 'Study Go' },
    unitOfWork,
  )

  assert.deepEqual(result, {
    created: false,
    reason: 'not_authorized',
  })

  assert.equal(created.length, 0)
})

test('rejects repository creation results from another workspace', async () => {
  const { unitOfWork, created } = createTestUnitOfWork({
    createdItemWorkspaceId: 'workspace-other',
  })

  await assert.rejects(
    createPlanItem(
      context,
      workspace,
      { title: 'Study Go' },
      unitOfWork,
    ),
    /invalid scope/i,
  )

  assert.equal(created.length, 1)
})

test('rejects repository creation results from another account', async () => {
  const { unitOfWork } = createTestUnitOfWork({
    createdItemAccountId: 'account-other',
  })

  await assert.rejects(
    createPlanItem(
      context,
      workspace,
      { title: 'Study Go' },
      unitOfWork,
    ),
    /invalid scope/i,
  )
})

test('lists authorized workspace items', async () => {
  const { unitOfWork } = createTestUnitOfWork({
    items: [storedItem],
  })

  const result = await listPlanItems(context, workspace, unitOfWork)

  assert.equal(result.listed, true)

  if (result.listed) {
    assert.equal(result.items.length, 1)
    assert.equal(result.items[0].id, storedItem.id)
  }
})

test('denies listing when workspace access is missing', async () => {
  const { unitOfWork } = createTestUnitOfWork({
    accessAllowed: false,
    items: [storedItem],
  })

  const result = await listPlanItems(context, workspace, unitOfWork)

  assert.deepEqual(result, {
    listed: false,
    reason: 'not_authorized',
  })
})

test('rejects incorrectly scoped repository list results', async () => {
  const { unitOfWork } = createTestUnitOfWork({
    returnWrongWorkspaceItem: true,
  })

  const result = await listPlanItems(context, workspace, unitOfWork)

  assert.deepEqual(result, {
    listed: false,
    reason: 'not_authorized',
  })
})
