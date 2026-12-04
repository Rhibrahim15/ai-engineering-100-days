import type {
  PlanItemId,
  WorkspaceId,
} from '../../domain/models/ids.ts'

import type { Clock } from '../ports/clock.ts'
import type {
  TrustedExecutionContext,
  UnitOfWork,
} from '../ports/workspace-access.ts'

import {
  transitionWorkspacePlanItem,
  type ManagePlanItemResult,
} from './manage-plan-item.ts'

export function startPlanItem(
  context: TrustedExecutionContext | null,
  workspaceId: WorkspaceId | null,
  planItemId: PlanItemId | null,
  expectedUpdatedAt: unknown,
  unitOfWork: UnitOfWork,
  clock: Clock,
): Promise<ManagePlanItemResult> {
  return transitionWorkspacePlanItem(
    context,
    workspaceId,
    planItemId,
    'start',
    expectedUpdatedAt,
    unitOfWork,
    clock,
  )
}

export function completePlanItem(
  context: TrustedExecutionContext | null,
  workspaceId: WorkspaceId | null,
  planItemId: PlanItemId | null,
  expectedUpdatedAt: unknown,
  unitOfWork: UnitOfWork,
  clock: Clock,
): Promise<ManagePlanItemResult> {
  return transitionWorkspacePlanItem(
    context,
    workspaceId,
    planItemId,
    'complete',
    expectedUpdatedAt,
    unitOfWork,
    clock,
  )
}

export function cancelPlanItem(
  context: TrustedExecutionContext | null,
  workspaceId: WorkspaceId | null,
  planItemId: PlanItemId | null,
  expectedUpdatedAt: unknown,
  unitOfWork: UnitOfWork,
  clock: Clock,
): Promise<ManagePlanItemResult> {
  return transitionWorkspacePlanItem(
    context,
    workspaceId,
    planItemId,
    'cancel',
    expectedUpdatedAt,
    unitOfWork,
    clock,
  )
}