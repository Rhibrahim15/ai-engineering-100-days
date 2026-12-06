import type { AccountId, MembershipId, WorkspaceId } from '../../domain/models/ids.ts'
import type { Workspace, WorkspaceMembership, WorkspaceRole } from '../../domain/models/workspace.ts'
import type { PlanItemRepository } from './plan-item-repository.ts'
export interface TrustedExecutionContext {
  readonly principal: { readonly accountId: AccountId }
  readonly correlationId: string
}
declare const authorizedWorkspaceScopeBrand: unique symbol
export interface AuthorizedWorkspaceScope {
  readonly [authorizedWorkspaceScopeBrand]: true
  readonly accountId: AccountId
  readonly workspaceId: WorkspaceId
  readonly membershipId: MembershipId
  readonly role: WorkspaceRole
  readonly correlationId: string
}
export interface WorkspaceAccessQuery { readonly accountId: AccountId; readonly workspaceId: WorkspaceId }
export interface WorkspaceAccessRecord { readonly workspace: Workspace; readonly membership: WorkspaceMembership }
export interface WorkspaceAccessRepository {
  findForAccount(query: WorkspaceAccessQuery): Promise<WorkspaceAccessRecord | null>
}
export interface WorkspaceRepositories { readonly planItems: PlanItemRepository }
/**
 * Authorization lookup is separate from the scoped transaction. The adapter
 * MUST revalidate account, workspace, membership ID, role and active status
 * inside the transaction before exposing repositories. Revocation or role
 * changes between lookup and execute must fail closed.
 */
export interface UnitOfWork {
  readonly workspaceAccess: WorkspaceAccessRepository
  execute<T>(scope: AuthorizedWorkspaceScope, operation: (repositories: WorkspaceRepositories) => Promise<T>): Promise<T>
}
