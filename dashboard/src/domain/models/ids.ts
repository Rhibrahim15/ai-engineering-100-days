
declare const idBrand: unique symbol

export type BrandedId<Name extends string> = string & {
  readonly [idBrand]: Name
}

export type AccountId = BrandedId<'AccountId'>
export type WorkspaceId = BrandedId<'WorkspaceId'>
export type MembershipId = BrandedId<'MembershipId'>
export type PlanItemId = BrandedId<'PlanItemId'>
export type StudySessionId = BrandedId<'StudySessionId'>

function parseId<Name extends string>(
  value: unknown,
  name: Name,
): BrandedId<Name> {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${name} must be a non-empty string`)
  }

  return value.trim() as BrandedId<Name>
}

export const accountId = (value: unknown): AccountId =>
  parseId(value, 'AccountId')

export const workspaceId = (value: unknown): WorkspaceId =>
  parseId(value, 'WorkspaceId')

export const membershipId = (value: unknown): MembershipId =>
  parseId(value, 'MembershipId')

export const planItemId = (value: unknown): PlanItemId =>
  parseId(value, 'PlanItemId')

export const studySessionId = (value: unknown): StudySessionId =>
  parseId(value, 'StudySessionId')
