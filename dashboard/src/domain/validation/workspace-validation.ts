import {
  accountId,
  membershipId,
  workspaceId,
} from '../models/ids.ts'

import {
  parseUtcTimestamp,
  type Workspace,
  type WorkspaceMembership,
  type WorkspaceRole,
  type WorkspaceStatus,
  type MembershipStatus,
} from '../models/workspace.ts'

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  )
}

function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): T {
  if (
    typeof value !== 'string' ||
    !allowed.includes(value as T)
  ) {
    throw new Error(`Invalid ${field}`)
  }

  return value as T
}

export function parseWorkspace(input: unknown): Workspace {
  if (!isRecord(input)) {
    throw new Error('Workspace must be an object')
  }

  if (
    typeof input.name !== 'string' ||
    input.name.trim().length < 2 ||
    input.name.trim().length > 80
  ) {
    throw new Error('Workspace name must be 2–80 characters')
  }

  const createdAt = parseUtcTimestamp(input.createdAt)
  const updatedAt = parseUtcTimestamp(input.updatedAt)

  if (updatedAt < createdAt) {
    throw new Error('Workspace update time cannot precede creation')
  }

  return {
    id: workspaceId(input.id),
    ownerAccountId: accountId(input.ownerAccountId),
    name: input.name.trim(),
    status: oneOf<WorkspaceStatus>(
      input.status,
      ['active', 'archived'],
      'workspace status',
    ),
    createdAt,
    updatedAt,
  }
}

export function parseWorkspaceMembership(
  input: unknown,
): WorkspaceMembership {
  if (!isRecord(input)) {
    throw new Error('Membership must be an object')
  }

  return {
    id: membershipId(input.id),
    workspaceId: workspaceId(input.workspaceId),
    accountId: accountId(input.accountId),
    role: oneOf<WorkspaceRole>(
      input.role,
      ['owner', 'admin', 'member'],
      'workspace role',
    ),
    status: oneOf<MembershipStatus>(
      input.status,
      ['active', 'suspended', 'removed'],
      'membership status',
    ),
    createdAt: parseUtcTimestamp(input.createdAt),
  }
}
