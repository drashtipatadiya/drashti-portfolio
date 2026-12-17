/**
 * Motion is always on. Components still call `useReducedMotion()` so each animation keeps its
 * "skip" branch, but it now always reports false rather than reading the operating-system setting.
 */
export function useReducedMotion(): boolean {
  return false
}
