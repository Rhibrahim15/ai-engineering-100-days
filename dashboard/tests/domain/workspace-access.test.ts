import test from 'node:test'
import assert from 'node:assert/strict'

import {
  accountId,
  membershipId,
  workspaceId,
} from '../../src/domain/models/ids.ts'

import type {
  Workspace,
  WorkspaceMembership,
} from '../../src/domain/models/workspace.ts'

import type {
  TrustedExecutionContext,
  UnitOfWork,
} from '../../src/application/ports/workspace-access.ts'

import { checkWorkspaceAccess } from '../../src/application/use-cases/check-workspace-access.ts'

const ownerId = accountId('account-1')
const otherId = accountId('account-2')
const targetId = workspaceId('workspace-1')
const timestamp = '2026-12-02T10:00:00.000Z'

const workspace: Workspace = {
  id: targetId,
  ownerAccountId: ownerId,
  name: 'Personal Workspace',
  status: 'active',
  createdAt: timestamp as Workspace['createdAt'],
  updatedAt: timestamp as Workspace['updatedAt'],
}

const membership: WorkspaceMembership = {
  id: membershipId('membership-1'),
  workspaceId: targetId,
  accountId: ownerId,
  role: 'owner',
  status: 'active',
  createdAt: timestamp as WorkspaceMembership['createdAt'],
}

const context: TrustedExecutionContext = {
  principal: { accountId: ownerId },
  correlationId: 'test-request-1',
}

function makeUnitOfWork(
  record: {
    workspace: Workspace
    membership: WorkspaceMembership
  } | null,
): UnitOfWork {
  return {
    execute: async (operation) =>
      operation({
        workspaceAccess: {
          findForAccount: async () => record,
        },
      }),
  }
}

test('allows an authenticated member of the requested workspace', async () => {
  const result = await checkWorkspaceAccess(
    context,
    targetId,
    makeUnitOfWork({ workspace, membership }),
  )

  assert.deepEqual(result, { allowed: true })
})

test('denies a missing execution context', async () => {
  const result = await checkWorkspaceAccess(
    null,
    targetId,
    makeUnitOfWork({ workspace, membership }),
  )

  assert.deepEqual(result, {
    allowed: false,
    reason: 'unauthenticated',
  })
})

test('denies a missing workspace selector', async () => {
  const result = await checkWorkspaceAccess(
    context,
    null,
    makeUnitOfWork({ workspace, membership }),
  )

  assert.deepEqual(result, {
    allowed: false,
    reason: 'invalid_scope',
  })
})

test('denies when no matching membership is found', async () => {
  const result = await checkWorkspaceAccess(
    context,
    targetId,
    makeUnitOfWork(null),
  )

  assert.deepEqual(result, {
    allowed: false,
    reason: 'not_authorized',
  })
})

test('denies a repository result belonging to another account', async () => {
  const wrongMembership = {
    ...membership,
    accountId: otherId,
  }

  const result = await checkWorkspaceAccess(
    context,
    targetId,
    makeUnitOfWork({
      workspace,
      membership: wrongMembership,
    }),
  )

  assert.deepEqual(result, {
    allowed: false,
    reason: 'not_authorized',
  })
})

test('denies a repository result for another workspace', async () => {
  const wrongWorkspace = {
    ...workspace,
    id: workspaceId('workspace-2'),
  }

  const result = await checkWorkspaceAccess(
    context,
    targetId,
    makeUnitOfWork({
      workspace: wrongWorkspace,
      membership,
    }),
  )

  assert.deepEqual(result, {
    allowed: false,
    reason: 'not_authorized',
  })
})

test('denies archived workspaces', async () => {
  const archivedWorkspace = {
    ...workspace,
    status: 'archived' as const,
  }

  const result = await checkWorkspaceAccess(
    context,
    targetId,
    makeUnitOfWork({
      workspace: archivedWorkspace,
      membership,
    }),
  )

  assert.deepEqual(result, {
    allowed: false,
    reason: 'not_authorized',
  })
})
