
import type { WorkspaceId } from '../../domain/models/ids'
import { canAccessWorkspace } from '../../domain/models/workspace.ts'
import type {
  TrustedExecutionContext,
  UnitOfWork,
} from '../ports/workspace-access'

export type WorkspaceAccessResult =
  | { allowed: true }
  | {
      allowed: false
      reason: 'unauthenticated' | 'invalid_scope' | 'not_authorized'
    }

export async function checkWorkspaceAccess(
  context: TrustedExecutionContext | null,
  requestedWorkspaceId: WorkspaceId | null,
  unitOfWork: UnitOfWork,
): Promise<WorkspaceAccessResult> {
  if (!context?.principal?.accountId) {
    return { allowed: false, reason: 'unauthenticated' }
  }

  if (!requestedWorkspaceId) {
    return { allowed: false, reason: 'invalid_scope' }
  }

  return unitOfWork.execute(async ({ workspaceAccess }) => {
    const record = await workspaceAccess.findForAccount({
      accountId: context.principal.accountId,
      workspaceId: requestedWorkspaceId,
    })

    if (!record) {
      return { allowed: false, reason: 'not_authorized' }
    }

    // Defend against incorrectly scoped repository implementations.
    if (
      record.workspace.id !== requestedWorkspaceId ||
      record.membership.workspaceId !== requestedWorkspaceId ||
      record.membership.accountId !== context.principal.accountId
    ) {
      return { allowed: false, reason: 'not_authorized' }
    }

    if (!canAccessWorkspace(record.workspace, record.membership)) {
      return { allowed: false, reason: 'not_authorized' }
    }

    return { allowed: true }
  })
}
