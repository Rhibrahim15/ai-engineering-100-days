
import type {
  AccountId,
  MembershipId,
  WorkspaceId,
} from './ids'

export type UtcTimestamp = string & {
  readonly __brand: 'UtcTimestamp'
}

export type WorkspaceStatus = 'active' | 'archived'

export type WorkspaceRole = 'owner' | 'admin' | 'member'

export type MembershipStatus = 'active' | 'suspended' | 'removed'

export interface Workspace {
  id: WorkspaceId
  ownerAccountId: AccountId
  name: string
  status: WorkspaceStatus
  createdAt: UtcTimestamp
  updatedAt: UtcTimestamp
}

export interface WorkspaceMembership {
  id: MembershipId
  workspaceId: WorkspaceId
  accountId: AccountId
  role: WorkspaceRole
  status: MembershipStatus
  createdAt: UtcTimestamp
}

export function parseUtcTimestamp(value: unknown): UtcTimestamp {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
  ) {
    throw new Error('Timestamp must be a canonical UTC ISO timestamp')
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime()) || date.toISOString() !== value) {
    throw new Error('Invalid UTC timestamp')
  }

  return value as UtcTimestamp
}

/**
 * The owner of a workspace must have an owner membership.
 * An owner role cannot be assigned to another account.
 */
export function assertWorkspaceMembershipInvariant(
  workspace: Workspace,
  membership: WorkspaceMembership,
): void {
  if (workspace.id !== membership.workspaceId) {
    throw new Error('Membership belongs to a different workspace')
  }

  if (
    membership.role === 'owner' &&
    membership.accountId !== workspace.ownerAccountId
  ) {
    throw new Error('Only the workspace owner can hold the owner role')
  }

  if (
    membership.accountId === workspace.ownerAccountId &&
    membership.role !== 'owner'
  ) {
    throw new Error('Workspace owner must have the owner role')
  }
}

/**
 * This is a domain-level eligibility check, not a substitute
 * for server-side authentication or repository-level authorization.
 */
export function canAccessWorkspace(
  workspace: Workspace | null,
  membership: WorkspaceMembership | null,
): boolean {
  if (!workspace || !membership) return false
  if (workspace.status !== 'active') return false
  if (membership.status !== 'active') return false
  if (membership.workspaceId !== workspace.id) return false

  try {
    assertWorkspaceMembershipInvariant(workspace, membership)
    return true
  } catch {
    return false
  }
}
