import test from 'node:test'
import assert from 'node:assert/strict'

import {
  accountId,
  membershipId,
  workspaceId,
} from '../../src/domain/models/ids.ts'

import {
  canAccessWorkspace,
  assertWorkspaceMembershipInvariant,
  type Workspace,
  type WorkspaceMembership,
} from '../../src/domain/models/workspace.ts'

import {
  parseWorkspace,
  parseWorkspaceMembership,
} from '../../src/domain/validation/workspace-validation.ts'
const timestamp = '2026-12-02T10:00:00.000Z'

const workspace: Workspace = {
  id: workspaceId('workspace-1'),
  ownerAccountId: accountId('account-1'),
  name: 'Personal Workspace',
  status: 'active',
  createdAt: timestamp as Workspace['createdAt'],
  updatedAt: timestamp as Workspace['updatedAt'],
}

const ownerMembership: WorkspaceMembership = {
  id: membershipId('membership-1'),
  workspaceId: workspaceId('workspace-1'),
  accountId: accountId('account-1'),
  role: 'owner',
  status: 'active',
  createdAt: timestamp as WorkspaceMembership['createdAt'],
}

test('accepts a valid workspace', () => {
  const result = parseWorkspace({
    id: 'workspace-1',
    ownerAccountId: 'account-1',
    name: 'Personal Workspace',
    status: 'active',
    createdAt: timestamp,
    updatedAt: timestamp,
  })

  assert.equal(result.name, 'Personal Workspace')
})

test('rejects an invalid workspace name', () => {
  assert.throws(() =>
    parseWorkspace({
      id: 'workspace-1',
      ownerAccountId: 'account-1',
      name: ' ',
      status: 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
    }),
  )
})

test('rejects an invalid timestamp', () => {
  assert.throws(() =>
    parseWorkspace({
      id: 'workspace-1',
      ownerAccountId: 'account-1',
      name: 'Workspace',
      status: 'active',
      createdAt: 'not-a-date',
      updatedAt: timestamp,
    }),
  )
})

test('allows active membership in its own workspace', () => {
  assert.equal(
    canAccessWorkspace(workspace, ownerMembership),
    true,
  )
})

test('denies membership from another workspace', () => {
  const otherMembership = {
    ...ownerMembership,
    workspaceId: workspaceId('workspace-2'),
  }

  assert.equal(
    canAccessWorkspace(workspace, otherMembership),
    false,
  )
})

test('denies suspended membership', () => {
  const suspended = {
    ...ownerMembership,
    status: 'suspended' as const,
  }

  assert.equal(
    canAccessWorkspace(workspace, suspended),
    false,
  )
})

test('rejects owner role assigned to another account', () => {
  const invalidMembership = parseWorkspaceMembership({
    id: 'membership-2',
    workspaceId: 'workspace-1',
    accountId: 'account-2',
    role: 'owner',
    status: 'active',
    createdAt: timestamp,
  })

  assert.throws(() =>
    assertWorkspaceMembershipInvariant(workspace, invalidMembership),
  )
})

test('denies missing workspace or membership', () => {
  assert.equal(canAccessWorkspace(null, ownerMembership), false)
  assert.equal(canAccessWorkspace(workspace, null), false)
})
