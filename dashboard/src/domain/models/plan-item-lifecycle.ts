
import type { PlanItem } from './plan-item.ts'
import type { UtcTimestamp } from './workspace.ts'

export type PlanItemTransition =
  | 'start'
  | 'complete'
  | 'cancel'

export type PlanItemLifecycleResult =
  | {
      valid: true
      item: PlanItem
    }
  | {
      valid: false
      reason:
        | 'already_started'
        | 'not_started'
        | 'already_completed'
        | 'already_cancelled'
        | 'invalid_transition'
        | 'invalid_timestamp'
    }

export function transitionPlanItem(
  item: PlanItem,
  transition: PlanItemTransition,
  now: UtcTimestamp,
): PlanItemLifecycleResult {
  if (now < item.createdAt || now < item.updatedAt) {
    return { valid: false, reason: 'invalid_timestamp' }
  }

  switch (transition) {
    case 'start': {
      if (item.status === 'in_progress') {
        return { valid: false, reason: 'already_started' }
      }

      if (item.status === 'completed') {
        return { valid: false, reason: 'already_completed' }
      }

      if (item.status === 'cancelled') {
        return { valid: false, reason: 'already_cancelled' }
      }

      return {
        valid: true,
        item: {
          ...item,
          status: 'in_progress',
          completedAt: null,
          updatedAt: now,
        },
      }
    }

    case 'complete': {
      if (item.status === 'planned') {
        return { valid: false, reason: 'not_started' }
      }

      if (item.status === 'completed') {
        return { valid: false, reason: 'already_completed' }
      }

      if (item.status === 'cancelled') {
        return { valid: false, reason: 'already_cancelled' }
      }

      return {
        valid: true,
        item: {
          ...item,
          status: 'completed',
          completedAt: now,
          updatedAt: now,
        },
      }
    }

    case 'cancel': {
      if (item.status === 'completed') {
        return { valid: false, reason: 'already_completed' }
      }

      if (item.status === 'cancelled') {
        return { valid: false, reason: 'already_cancelled' }
      }

      return {
        valid: true,
        item: {
          ...item,
          status: 'cancelled',
          completedAt: null,
          updatedAt: now,
        },
      }
    }

    default:
      return { valid: false, reason: 'invalid_transition' }
  }
}
