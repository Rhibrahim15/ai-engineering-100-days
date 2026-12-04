
import test from 'node:test'
import assert from 'node:assert/strict'

import { parsePlanItem } from '../../src/domain/validation/plan-item-validation.ts'
import { parseUtcTimestamp } from '../../src/domain/models/workspace.ts'
import { transitionPlanItem } from '../../src/domain/models/plan-item-lifecycle.ts'

const plannedItem = parsePlanItem({
  id: 'plan-001',
  workspaceId: 'workspace-001',
  createdByAccountId: 'account-001',
  title: 'Complete AI engineering exercises',
  description: null,
  status: 'planned',
  dueAt: null,
  completedAt: null,
  createdAt: '2026-12-02T08:00:00.000Z',
  updatedAt: '2026-12-02T08:00:00.000Z',
})

const now = parseUtcTimestamp('2026-12-02T09:00:00.000Z')

test('starts a planned item', () => {
  const result = transitionPlanItem(plannedItem, 'start', now)

  assert.equal(result.valid, true)

  if (result.valid) {
    assert.equal(result.item.status, 'in_progress')
    assert.equal(result.item.updatedAt, now)
  }
})

test('rejects starting an already started item', () => {
  const item = {
    ...plannedItem,
    status: 'in_progress' as const,
  }

  const result = transitionPlanItem(item, 'start', now)

  assert.deepEqual(result, {
    valid: false,
    reason: 'already_started',
  })
})

test('rejects completing an item that has not started', () => {
  const result = transitionPlanItem(plannedItem, 'complete', now)

  assert.deepEqual(result, {
    valid: false,
    reason: 'not_started',
  })
})

test('completes an in-progress item', () => {
  const item = {
    ...plannedItem,
    status: 'in_progress' as const,
  }

  const result = transitionPlanItem(item, 'complete', now)

  assert.equal(result.valid, true)

  if (result.valid) {
    assert.equal(result.item.status, 'completed')
    assert.equal(result.item.completedAt, now)
  }
})

test('cancels a planned item', () => {
  const result = transitionPlanItem(plannedItem, 'cancel', now)

  assert.equal(result.valid, true)

  if (result.valid) {
    assert.equal(result.item.status, 'cancelled')
    assert.equal(result.item.completedAt, null)
  }
})

test('cancels an in-progress item', () => {
  const item = {
    ...plannedItem,
    status: 'in_progress' as const,
  }

  const result = transitionPlanItem(item, 'cancel', now)

  assert.equal(result.valid, true)

  if (result.valid) {
    assert.equal(result.item.status, 'cancelled')
  }
})

test('rejects restarting a cancelled item', () => {
  const item = {
    ...plannedItem,
    status: 'cancelled' as const,
  }

  const result = transitionPlanItem(item, 'start', now)

  assert.deepEqual(result, {
    valid: false,
    reason: 'already_cancelled',
  })
})

test('rejects cancelling a completed item', () => {
  const item = {
    ...plannedItem,
    status: 'completed' as const,
    completedAt: now,
    updatedAt: now,
  }

  const later = parseUtcTimestamp('2026-12-02T10:00:00.000Z')

  const result = transitionPlanItem(item, 'cancel', later)

  assert.deepEqual(result, {
    valid: false,
    reason: 'already_completed',
  })
})

test('rejects completing an already completed item', () => {
  const item = {
    ...plannedItem,
    status: 'completed' as const,
    completedAt: now,
    updatedAt: now,
  }

  const later = parseUtcTimestamp('2026-12-02T10:00:00.000Z')

  const result = transitionPlanItem(item, 'complete', later)

  assert.deepEqual(result, {
    valid: false,
    reason: 'already_completed',
  })
})

test('rejects timestamps older than the latest update', () => {
  const earlier = parseUtcTimestamp('2026-12-02T07:00:00.000Z')

  const result = transitionPlanItem(plannedItem, 'start', earlier)

  assert.deepEqual(result, {
    valid: false,
    reason: 'invalid_timestamp',
  })
})
