import {
  accountId,
  planItemId,
  workspaceId,
} from '../models/ids.ts'

import {
  assertPlanItemInvariant,
  type PlanItem,
  type PlanItemStatus,
} from '../models/plan-item.ts'

import {
  parseUtcTimestamp,
  type UtcTimestamp,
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
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new Error(`Invalid ${field}`)
  }

  return value as T
}

function nullableTimestamp(value: unknown): UtcTimestamp | null {
  return value === null ? null : parseUtcTimestamp(value)
}

export function parsePlanItem(input: unknown): PlanItem {
  if (!isRecord(input)) {
    throw new Error('Plan item must be an object')
  }

  if (
    typeof input.title !== 'string' ||
    input.title.trim().length < 3 ||
    input.title.trim().length > 120
  ) {
    throw new Error('Plan item title must be 3–120 characters')
  }

  let description: string | null = null

  if (input.description !== null) {
    if (
      typeof input.description !== 'string' ||
      input.description.length > 2000
    ) {
      throw new Error('Plan item description must be at most 2000 characters')
    }

    description = input.description.trim() || null
  }

  const item: PlanItem = {
    id: planItemId(input.id),
    workspaceId: workspaceId(input.workspaceId),
    createdByAccountId: accountId(input.createdByAccountId),
    title: input.title.trim(),
    description,
    status: oneOf<PlanItemStatus>(
      input.status,
      ['planned', 'in_progress', 'completed', 'cancelled'],
      'plan item status',
    ),
    dueAt: nullableTimestamp(input.dueAt),
    completedAt: nullableTimestamp(input.completedAt),
    createdAt: parseUtcTimestamp(input.createdAt),
    updatedAt: parseUtcTimestamp(input.updatedAt),
  }

  assertPlanItemInvariant(item)

  return item
}