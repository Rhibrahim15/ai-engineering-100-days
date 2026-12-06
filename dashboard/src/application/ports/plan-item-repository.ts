import type { PlanItemId } from '../../domain/models/ids.ts'
import type { PlanItem } from '../../domain/models/plan-item.ts'
import type { UtcTimestamp } from '../../domain/models/workspace.ts'
export interface CreatePlanItemRecord {
  readonly title: string
  readonly description: string | null
  readonly dueAt: PlanItem['dueAt']
}
export interface ConditionalPlanItemUpdate {
  readonly planItemId: PlanItemId
  readonly expectedUpdatedAt: UtcTimestamp
  readonly nextItem: PlanItem
}
export type ConditionalPlanItemUpdateResult =
  | { readonly updated: true; readonly item: PlanItem }
  | { readonly updated: false; readonly reason: 'not_found' | 'conflict' }
/** Repository methods are bound to one authorized scope; no tenant selector is accepted. */
export interface PlanItemRepository {
  create(input: CreatePlanItemRecord): Promise<PlanItem>
  list(): Promise<readonly PlanItem[]>
  findById(planItemId: PlanItemId): Promise<PlanItem | null>
  updateIfUnchanged(input: ConditionalPlanItemUpdate): Promise<ConditionalPlanItemUpdateResult>
}
