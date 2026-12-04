import type {
  AccountId,
  WorkspaceId,
} from '../../domain/models/ids.ts'

import {
  canAccessWorkspace,
  type WorkspaceRole,
} from '../../domain/models/workspace.ts'

import type {
  AuthorizedWorkspaceScope,
  TrustedExecutionContext,
  WorkspaceRepositories,
} from '../ports/workspace-access.ts'

export type WorkspaceAuthorizationResult =
  | {
      readonly allowed: true
      readonly accountId: AccountId
      readonly role: WorkspaceRole
      readonly scope: AuthorizedWorkspaceScope
    }
  | {
      readonly allowed: false
      readonly reason:
        | 'unauthenticated'
        | 'invalid_scope'
        | 'not_authorized'
    }

/**
 * Authorize a trusted principal to access a workspace.
 *
 * Security requirements:
 * - The principal comes from server-verified authentication.
 * - The requested workspace ID is only a selector, never authority.
 * - Repository queries must be scoped by both account and workspace.
 * - The returned records must match the requested scope.
 * - Workspace and membership invariants must pass.
 *
 * The returned scope is created only after all checks succeed. Its brand
 * prevents accidental construction by ordinary TypeScript callers; the
 * trusted server and persistence adapter must still enforce authorization
 * at runtime.
 */
export async function authorizeWorkspace(
  context: TrustedExecutionContext | null,
  requestedWorkspaceId: WorkspaceId | null,
  repositories: WorkspaceRepositories,
): Promise<WorkspaceAuthorizationResult> {
  if (!context?.principal?.accountId) {
    return {
      allowed: false,
      reason: 'unauthenticated',
    }
  }

  if (!requestedWorkspaceId) {
    return {
      allowed: false,
      reason: 'invalid_scope',
    }
  }

  const accountId = context.principal.accountId

  const record = await repositories.workspaceAccess.findForAccount({
    accountId,
    workspaceId: requestedWorkspaceId,
  })

  if (!record) {
    return {
      allowed: false,
      reason: 'not_authorized',
    }
  }

  if (
    record.workspace.id !== requestedWorkspaceId ||
    record.membership.workspaceId !== requestedWorkspaceId ||
    record.membership.accountId !== accountId ||
    !canAccessWorkspace(
      record.workspace,
      record.membership,
    )
  ) {
    return {
      allowed: false,
      reason: 'not_authorized',
    }
  }

  const scope = Object.freeze({
    accountId,
    workspaceId: record.workspace.id,
    membershipId: record.membership.id,
    role: record.membership.role,
    correlationId: context.correlationId,
  }) as AuthorizedWorkspaceScope

  return {
    allowed: true,
    accountId,
    role: record.membership.role,
    scope,
  }
}
