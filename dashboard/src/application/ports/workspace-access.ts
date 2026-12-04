import type {
  AccountId,
  MembershipId,
  WorkspaceId,
} from '../../domain/models/ids.ts'

import type {
  Workspace,
  WorkspaceMembership,
  WorkspaceRole,
} from '../../domain/models/workspace.ts'

import type { PlanItemRepository } from './plan-item-repository.ts'

/**
 * Identity established by trusted server-side authentication middleware.
 *
 * This is not constructed from request-body, query-string, route, or
 * browser-storage values. The current frontend-only test harness uses
 * synthetic contexts; it is not a production authentication mechanism.
 */
export interface TrustedExecutionContext {
  readonly principal: {
    readonly accountId: AccountId
  }
  readonly correlationId: string
}

/**
 * Opaque compile-time marker for a workspace scope that has passed the
 * application authorization checks. TypeScript branding is a developer
 * guardrail, not a runtime security boundary.
 */
declare const authorizedWorkspaceScopeBrand: unique symbol

export interface AuthorizedWorkspaceScope {
  readonly [authorizedWorkspaceScopeBrand]: true
  readonly accountId: AccountId
  readonly workspaceId: WorkspaceId
  readonly membershipId: MembershipId
  readonly role: WorkspaceRole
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

/**
 * Private repositories are still being migrated to scope-bound methods.
 * This interface is retained during that migration step; the next change
 * will make UnitOfWork.execute require AuthorizedWorkspaceScope and expose
 * only repositories bound to that scope.
 */
export interface WorkspaceRepositories {
  readonly workspaceAccess: WorkspaceAccessRepository
  readonly planItems: PlanItemRepository
}

export interface UnitOfWork {
  execute<T>(
    operation: (repositories: WorkspaceRepositories) => Promise<T>,
  ): Promise<T>
}
