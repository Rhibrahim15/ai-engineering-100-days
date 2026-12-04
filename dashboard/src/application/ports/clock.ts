import type { UtcTimestamp } from '../../domain/models/workspace.ts'

/**
 * The application receives time from a trusted server-side clock.
 * Production adapters must not derive this value from client input.
 */
export interface Clock {
  now(): UtcTimestamp
}