import type {
  PlanItemId,
  WorkspaceId,
} from '../../domain/models/ids.ts'

import {
  assertPlanItemInvariant,
  type PlanItem,
} from '../../domain/models/plan-item.ts'

import {
  transitionPlanItem,
  type PlanItemTransition,
} from '../../domain/models/plan-item-lifecycle.ts'

import {
  parseUtcTimestamp,
  type UtcTimestamp,
} from '../../domain/models/workspace.ts'

import type { Clock } from '../ports/clock.ts'

import type {
  AuthorizedWorkspaceScope,
  TrustedExecutionContext,
  UnitOfWork,
  WorkspaceRepositories,
} from '../ports/workspace-access.ts'

import { authorizeWorkspace } from './authorize-workspace.ts'

type MutationFailureReason =
  | 'unauthenticated' | 'invalid_scope' | 'not_authorized' | 'not_found'
  | 'forbidden' | 'conflict' | 'invalid_transition' | 'invalid_timestamp' | 'invalid_input'
export type ManagePlanItemResult =
  | { readonly updated: true; readonly item: PlanItem }
  | { readonly updated: false; readonly reason: MutationFailureReason }

function canManageItem(role: 'owner' | 'admin' | 'member', accountId: PlanItem['createdByAccountId'], item: PlanItem): boolean {
  return role === 'owner' || role === 'admin' || item.createdByAccountId === accountId
}

async function persistChangedItem(repositories: WorkspaceRepositories, scope: AuthorizedWorkspaceScope, item: PlanItem, expectedUpdatedAt: UtcTimestamp): Promise<ManagePlanItemResult> {
  const result = await repositories.planItems.updateIfUnchanged({ planItemId: item.id, expectedUpdatedAt, nextItem: item })
  if (!result.updated) return { updated: false, reason: result.reason }
  if (result.item.id !== item.id || result.item.workspaceId !== scope.workspaceId ||
      result.item.createdByAccountId !== item.createdByAccountId || result.item.updatedAt !== item.updatedAt) {
    throw new Error('Plan item repository returned an invalid or inconsistent result')
  }
  return { updated: true, item: result.item }
}

/** Start, complete, or cancel a PlanItem using a caller-supplied concurrency token. */
export async function transitionWorkspacePlanItem(
  context: TrustedExecutionContext | null, requestedWorkspaceId: WorkspaceId | null,
  requestedPlanItemId: PlanItemId | null, transition: PlanItemTransition,
  expectedUpdatedAt: unknown, unitOfWork: UnitOfWork, clock: Clock,
): Promise<ManagePlanItemResult> {
  let expectedVersion: UtcTimestamp
  try { expectedVersion = parseUtcTimestamp(expectedUpdatedAt) } catch { return { updated: false, reason: 'invalid_input' } }
  const access = await authorizeWorkspace(context, requestedWorkspaceId, unitOfWork.workspaceAccess)
  if (!access.allowed) return { updated: false, reason: access.reason }
  return unitOfWork.execute(access.scope, async repositories => {
    if (!requestedPlanItemId) return { updated: false, reason: 'invalid_scope' }
    const item = await repositories.planItems.findById(requestedPlanItemId)
    if (!item || item.workspaceId !== access.scope.workspaceId) return { updated: false, reason: 'not_found' }
    if (!canManageItem(access.role, access.accountId, item)) return { updated: false, reason: 'forbidden' }
    if (item.updatedAt !== expectedVersion) return { updated: false, reason: 'conflict' }
    let now: UtcTimestamp
    try { now = parseUtcTimestamp(clock.now()) } catch { return { updated: false, reason: 'invalid_timestamp' } }
    const transitionResult = transitionPlanItem(item, transition, now)
    if (!transitionResult.valid) return { updated: false, reason: transitionResult.reason === 'invalid_timestamp' ? 'invalid_timestamp' : 'invalid_transition' }
    return persistChangedItem(repositories, access.scope, transitionResult.item, expectedVersion)
  })
}

export interface UpdatePlanItemInput { readonly title?: unknown; readonly description?: unknown; readonly dueAt?: unknown }
interface ParsedUpdatePlanItemInput { readonly title?: string; readonly description?: string | null; readonly dueAt?: UtcTimestamp | null }
function parseUpdateInput(input: UpdatePlanItemInput): ParsedUpdatePlanItemInput | null {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return null
  const hasTitle = Object.hasOwn(input, 'title'), hasDescription = Object.hasOwn(input, 'description'), hasDueAt = Object.hasOwn(input, 'dueAt')
  if (!hasTitle && !hasDescription && !hasDueAt) return null
  const parsed: { title?: string; description?: string | null; dueAt?: UtcTimestamp | null } = {}
  if (hasTitle) {
    if (typeof input.title !== 'string' || input.title.trim().length < 3 || input.title.trim().length > 120) return null
    parsed.title = input.title.trim()
  }
  if (hasDescription) {
    if (input.description !== null && (typeof input.description !== 'string' || input.description.length > 2000)) return null
    parsed.description = typeof input.description === 'string' ? input.description.trim() || null : null
  }
  if (hasDueAt) {
    if (input.dueAt === null) parsed.dueAt = null
    else { try { parsed.dueAt = parseUtcTimestamp(input.dueAt) } catch { return null } }
  }
  return parsed
}

/** Edit metadata without allowing clients to change lifecycle or ownership fields. */
export async function updateWorkspacePlanItem(
  context: TrustedExecutionContext | null, requestedWorkspaceId: WorkspaceId | null,
  requestedPlanItemId: PlanItemId | null, input: UpdatePlanItemInput,
  expectedUpdatedAt: unknown, unitOfWork: UnitOfWork, clock: Clock,
): Promise<ManagePlanItemResult> {
  const parsed = parseUpdateInput(input)
  if (!parsed) return { updated: false, reason: 'invalid_input' }
  let expectedVersion: UtcTimestamp
  try { expectedVersion = parseUtcTimestamp(expectedUpdatedAt) } catch { return { updated: false, reason: 'invalid_input' } }
  const access = await authorizeWorkspace(context, requestedWorkspaceId, unitOfWork.workspaceAccess)
  if (!access.allowed) return { updated: false, reason: access.reason }
  return unitOfWork.execute(access.scope, async repositories => {
    if (!requestedPlanItemId) return { updated: false, reason: 'invalid_scope' }
    const item = await repositories.planItems.findById(requestedPlanItemId)
    if (!item || item.workspaceId !== access.scope.workspaceId) return { updated: false, reason: 'not_found' }
    if (!canManageItem(access.role, access.accountId, item)) return { updated: false, reason: 'forbidden' }
    if (item.updatedAt !== expectedVersion) return { updated: false, reason: 'conflict' }
    let now: UtcTimestamp
    try { now = parseUtcTimestamp(clock.now()) } catch { return { updated: false, reason: 'invalid_timestamp' } }
    if (now < item.updatedAt) return { updated: false, reason: 'invalid_timestamp' }
    const nextItem: PlanItem = { ...item, ...parsed, updatedAt: now }
    try { assertPlanItemInvariant(nextItem) } catch { return { updated: false, reason: 'invalid_input' } }
    return persistChangedItem(repositories, access.scope, nextItem, expectedVersion)
  })
}
