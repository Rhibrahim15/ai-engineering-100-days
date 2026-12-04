
import type { WorkspaceId } from '../../domain/models/ids.ts'
import type { PlanItem } from '../../domain/models/plan-item.ts'

import type {
  TrustedExecutionContext,
  UnitOfWork,
} from '../ports/workspace-access.ts'

import { authorizeWorkspace } from './authorize-workspace.ts'

export type ListPlanItemsResult =
  | { listed: true; items: readonly PlanItem[] }
  | {
      listed: false
      reason: 'unauthenticated' | 'invalid_scope' | 'not_authorized'
    }

export async function listPlanItems(
  context: TrustedExecutionContext | null,
  requestedWorkspaceId: WorkspaceId | null,
  unitOfWork: UnitOfWork,
): Promise<ListPlanItemsResult> {
  return unitOfWork.execute(async (repositories) => {
    const access = await authorizeWorkspace(
      context,
      requestedWorkspaceId,
      repositories,
    )

    if (!access.allowed) {
      return { listed: false, reason: access.reason }
    }

    const workspaceId = requestedWorkspaceId!

    const items = await repositories.planItems.listForWorkspace(
      workspaceId,
    )

    // Reject incorrectly scoped repository results.
    if (items.some((item) => item.workspaceId !== workspaceId)) {
      return { listed: false, reason: 'not_authorized' }
    }

    return { listed: true, items }
  })
}
