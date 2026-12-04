import type {
  AccountId,
  PlanItemId,
  WorkspaceId,
} from './ids.ts'

import {
  type UtcTimestamp,
} from './workspace.ts'

export type PlanItemStatus =
  | 'planned'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

export interface PlanItem {
  readonly id: PlanItemId
  readonly workspaceId: WorkspaceId
  readonly createdByAccountId: AccountId
  readonly title: string
  readonly description: string | null
  readonly status: PlanItemStatus
  readonly dueAt: UtcTimestamp | null
  readonly completedAt: UtcTimestamp | null
  readonly createdAt: UtcTimestamp
  readonly updatedAt: UtcTimestamp
}

export function assertPlanItemInvariant(item: PlanItem): void {
  if (item.updatedAt < item.createdAt) {
    throw new Error('Plan item update time cannot precede creation')
  }

  if (item.status === 'completed' && item.completedAt === null) {
    throw new Error('Completed plan items must have a completion timestamp')
  }

  if (item.status !== 'completed' && item.completedAt !== null) {
    throw new Error(
      'Only completed plan items can have a completion timestamp',
    )
  }

  if (
    item.completedAt !== null &&
    (item.completedAt < item.createdAt ||
      item.completedAt > item.updatedAt)
  ) {
    throw new Error('Invalid plan item completion timestamp')
  }
}
