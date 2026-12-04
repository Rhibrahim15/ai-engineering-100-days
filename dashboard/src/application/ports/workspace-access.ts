
import type {
  AccountId,
  WorkspaceId,
} from '../../domain/models/ids.ts'

import type {
  Workspace,
  WorkspaceMembership,
} from '../../domain/models/workspace.ts'

import type { PlanItemRepository } from './plan-item-repository.ts'

export interface TrustedExecutionContext {
  readonly principal: {
    readonly accountId: AccountId
  }
  readonly correlationId: string
}

export interface WorkspaceAccessQuery {
  readonly accountId: AccountId
  readonly workspaceId: WorkspaceId
}

export interface WorkspaceAccessRecord {
  readonly workspace: Workspace
  readonly membership: WorkspaceMembership
}

export interface WorkspaceAccessRepository {
  findForAccount(
    query: WorkspaceAccessQuery,
  ): Promise<WorkspaceAccessRecord | null>
}

export interface WorkspaceRepositories {
  readonly workspaceAccess: WorkspaceAccessRepository
  readonly planItems: PlanItemRepository
}

export interface UnitOfWork {
  execute<T>(
    operation: (repositories: WorkspaceRepositories) => Promise<T>,
  ): Promise<T>
}
