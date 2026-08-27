/**
 * Generates a display name that is unique per test run, so parallel tests
 * never collide on the SUT's "name already exists" registration check.
 *
 * Format: qa-<workerIndex>-<timestamp>-<random>. Always lowercase letters,
 * numbers, and dashes, so it never trips the SUT's name validation rules.
 */
export function uniqueDisplayName(prefix = 'qa'): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${random}`;
}
