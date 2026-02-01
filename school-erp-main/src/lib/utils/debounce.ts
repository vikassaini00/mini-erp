// src/lib/utils/debounce.ts

/**
 * Debounce utility that delays function execution until after a pause.
 * Returns a promise that resolves with the original function's return value.
 *
 * @param func - The function to debounce.
 * @param waitFor - Delay in milliseconds.
 */
export function debounce<Args extends unknown[], Return>(
  func: (...args: Args) => Return | Promise<Return>,
  waitFor: number
): (...args: Args) => Promise<Awaited<Return>> {
  let timeout: NodeJS.Timeout;

  return (...args: Args): Promise<Awaited<Return>> =>
    new Promise((resolve) => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        const result = func(...args);
        Promise.resolve(result).then(resolve);
      }, waitFor);
    });
}
