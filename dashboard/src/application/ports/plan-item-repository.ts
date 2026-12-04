
import type {
  AccountId,
  PlanItemId,
  WorkspaceId,
} from '../../domain/models/ids.ts'

import type { PlanItem } from '../../domain/models/plan-item.ts'
import type { UtcTimestamp } from '../../domain/models/workspace.ts'

export interface CreatePlanItemRecord {
  readonly workspaceId: WorkspaceId
  readonly createdByAccountId: AccountId
  readonly title: string
  readonly description: string | null
  readonly dueAt: PlanItem['dueAt']
}

export interface FindPlanItemQuery {
  readonly workspaceId: WorkspaceId
  readonly planItemId: PlanItemId
}

export interface ConditionalPlanItemUpdate {
  readonly workspaceId: WorkspaceId
  readonly planItemId: PlanItemId
  readonly expectedUpdatedAt: UtcTimestamp
  readonly nextItem: PlanItem
}

export type ConditionalPlanItemUpdateResult =
  | {
      readonly updated: true
      readonly item: PlanItem
    }
  | {
      readonly updated: false
      readonly reason: 'not_found' | 'conflict'
    }

export interface PlanItemRepository {

  create(
    input: CreatePlanItemRecord,
  ): Promise<PlanItem>

  /**
   * Return only PlanItems belonging to the specified workspace.
   */
  listForWorkspace(
    workspaceId: WorkspaceId,
  ): Promise<readonly PlanItem[]>

  /**
   * Find one PlanItem using both its ID and workspace ID.
   *
   * A missing item or an item outside the workspace returns null.
   */
  findByIdForWorkspace(
    query: FindPlanItemQuery,
  ): Promise<PlanItem | null>

  /**
   * Atomically update a PlanItem if its current version matches.
   *
   * The persistence adapter must perform a single conditional
   * database operation that verifies:
   *
   * - The item belongs to workspaceId.
   * - The item ID matches planItemId.
   * - The persisted updatedAt equals expectedUpdatedAt.
   *
   * If no item matches the workspace and item identifiers,
   * return not_found.
   *
   * If the item exists but its version has changed,
   * return conflict.
   *
   * Never implement this as an unprotected read followed by write.
   */
  updateIfUnchanged(
    input: ConditionalPlanItemUpdate,
  ): Promise<ConditionalPlanItemUpdateResult>
}
