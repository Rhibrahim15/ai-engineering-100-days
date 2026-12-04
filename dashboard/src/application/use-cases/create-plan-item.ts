
import type { WorkspaceId } from '../../domain/models/ids.ts'
import type { PlanItem } from '../../domain/models/plan-item.ts'

import {
  parseUtcTimestamp,
  type UtcTimestamp,
} from '../../domain/models/workspace.ts'

import type {
  TrustedExecutionContext,
  UnitOfWork,
} from '../ports/workspace-access.ts'

import { authorizeWorkspace } from './authorize-workspace.ts'

export interface CreatePlanItemInput {
  readonly title: unknown
  readonly description?: unknown
  readonly dueAt?: unknown
}

export type CreatePlanItemResult =
  | { created: true; item: PlanItem }
  | {
      created: false
      reason:
        | 'unauthenticated'
        | 'invalid_scope'
        | 'not_authorized'
        | 'invalid_input'
    }

interface ParsedCreateInput {
  readonly title: string
  readonly description: string | null
  readonly dueAt: UtcTimestamp | null
}

function parseCreateInput(
  input: CreatePlanItemInput,
): ParsedCreateInput | null {
  if (
    typeof input.title !== 'string' ||
    input.title.trim().length < 3 ||
    input.title.trim().length > 120
  ) {
    return null
  }

  let description: string | null = null

  if (input.description !== undefined && input.description !== null) {
    if (
      typeof input.description !== 'string' ||
      input.description.length > 2000
    ) {
      return null
    }

    description = input.description.trim() || null
  }

  let dueAt: UtcTimestamp | null = null

  if (input.dueAt !== undefined && input.dueAt !== null) {
    try {
      dueAt = parseUtcTimestamp(input.dueAt)
    } catch {
      return null
    }
  }

  return {
    title: input.title.trim(),
    description,
    dueAt,
  }
}

export async function createPlanItem(
  context: TrustedExecutionContext | null,
  requestedWorkspaceId: WorkspaceId | null,
  input: CreatePlanItemInput,
  unitOfWork: UnitOfWork,
): Promise<CreatePlanItemResult> {
  const parsed = parseCreateInput(input)

  if (!parsed) {
    return { created: false, reason: 'invalid_input' }
  }

  return unitOfWork.execute(async (repositories) => {
    const access = await authorizeWorkspace(
      context,
      requestedWorkspaceId,
      repositories,
    )

    if (!access.allowed) {
      return { created: false, reason: access.reason }
    }

    // These values originate from the trusted context and authorized selector.
    const accountId = context!.principal.accountId
    const workspaceId = requestedWorkspaceId!

    const item = await repositories.planItems.create({
      workspaceId,
      createdByAccountId: accountId,
      ...parsed,
    })

    if (
      item.workspaceId !== workspaceId ||
      item.createdByAccountId !== accountId
    ) {
      throw new Error('Plan item repository returned an invalid scope')
    }

    return { created: true, item }
  })
}
