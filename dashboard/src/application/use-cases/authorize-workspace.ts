import type { AccountId, WorkspaceId } from '../../domain/models/ids.ts'
import { canAccessWorkspace, type WorkspaceRole } from '../../domain/models/workspace.ts'
import type { AuthorizedWorkspaceScope, TrustedExecutionContext, WorkspaceAccessRepository } from '../ports/workspace-access.ts'

export type WorkspaceAuthorizationResult =
  | { readonly allowed: true; readonly accountId: AccountId; readonly role: WorkspaceRole; readonly scope: AuthorizedWorkspaceScope }
  | { readonly allowed: false; readonly reason: 'unauthenticated' | 'invalid_scope' | 'not_authorized' }

/** Issue an immutable scope only after trusted-principal and active-membership checks. */
export async function authorizeWorkspace(
  context: TrustedExecutionContext | null,
  requestedWorkspaceId: WorkspaceId | null,
  workspaceAccess: WorkspaceAccessRepository,
): Promise<WorkspaceAuthorizationResult> {
  if (!context?.principal?.accountId) return { allowed: false, reason: 'unauthenticated' }
  if (!requestedWorkspaceId) return { allowed: false, reason: 'invalid_scope' }
  const accountId = context.principal.accountId
  const record = await workspaceAccess.findForAccount({ accountId, workspaceId: requestedWorkspaceId })
  if (!record) return { allowed: false, reason: 'not_authorized' }
  if (
    record.workspace.id !== requestedWorkspaceId ||
    record.membership.workspaceId !== requestedWorkspaceId ||
    record.membership.accountId !== accountId ||
    !canAccessWorkspace(record.workspace, record.membership)
  ) return { allowed: false, reason: 'not_authorized' }
  const scope = Object.freeze({
    accountId,
    workspaceId: record.workspace.id,
    membershipId: record.membership.id,
    role: record.membership.role,
    correlationId: context.correlationId,
  }) as AuthorizedWorkspaceScope
  return { allowed: true, accountId, role: record.membership.role, scope }
}
