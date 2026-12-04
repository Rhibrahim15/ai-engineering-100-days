
import test from 'node:test'
import assert from 'node:assert/strict'

import { parsePlanItem } from '../../src/domain/validation/plan-item-validation.ts'

const validPlanItem = {
  id: 'plan-001',
  workspaceId: 'workspace-001',
  createdByAccountId: 'account-001',
  title: 'Complete Go programming exercises',
  description: 'Finish the current learning module.',
  status: 'planned',
  dueAt: '2026-12-10T12:00:00.000Z',
  completedAt: null,
  createdAt: '2026-12-02T08:00:00.000Z',
  updatedAt: '2026-12-02T08:00:00.000Z',
}

test('parses a valid planned item', () => {
  const result = parsePlanItem(validPlanItem)

  assert.equal(result.title, validPlanItem.title)
  assert.equal(result.status, 'planned')
  assert.equal(result.completedAt, null)
})

test('trims the title and description', () => {
  const result = parsePlanItem({
    ...validPlanItem,
    title: '  Learn TypeScript  ',
    description: '  Study the fundamentals.  ',
  })

  assert.equal(result.title, 'Learn TypeScript')
  assert.equal(result.description, 'Study the fundamentals.')
})

test('rejects a non-object input', () => {
  assert.throws(() => parsePlanItem(null), /must be an object/)
})

test('rejects a title that is too short', () => {
  assert.throws(
    () => parsePlanItem({ ...validPlanItem, title: 'AB' }),
    /3–120 characters/,
  )
})

test('rejects an invalid status', () => {
  assert.throws(
    () => parsePlanItem({ ...validPlanItem, status: 'pending' }),
    /Invalid plan item status/,
  )
})

test('rejects an invalid workspace ID', () => {
  assert.throws(
    () => parsePlanItem({ ...validPlanItem, workspaceId: '  ' }),
    /WorkspaceId/,
  )
})

test('rejects a completed item without completedAt', () => {
  assert.throws(
    () => parsePlanItem({ ...validPlanItem, status: 'completed' }),
    /completion timestamp/,
  )
})

test('rejects a non-completed item with completedAt', () => {
  assert.throws(
    () =>
      parsePlanItem({
        ...validPlanItem,
        completedAt: '2026-12-02T09:00:00.000Z',
      }),
    /Only completed plan items/,
  )
})

test('accepts a completed item with valid completion time', () => {
  const result = parsePlanItem({
    ...validPlanItem,
    status: 'completed',
    completedAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-02T09:00:00.000Z',
  })

  assert.equal(result.status, 'completed')
})

test('rejects an update time before creation', () => {
  assert.throws(
    () =>
      parsePlanItem({
        ...validPlanItem,
        updatedAt: '2026-12-01T08:00:00.000Z',
      }),
    /update time cannot precede creation/,
  )
})

test('rejects a completion time after the last update', () => {
  assert.throws(
    () =>
      parsePlanItem({
        ...validPlanItem,
        status: 'completed',
        completedAt: '2026-12-03T09:00:00.000Z',
        updatedAt: '2026-12-02T09:00:00.000Z',
      }),
    /Invalid plan item completion timestamp/,
  )
})
