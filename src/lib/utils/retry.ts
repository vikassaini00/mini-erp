// utils/retry.ts
export async function retry<T>(fn: () => Promise<T>, retries = 2, delayMs = 500): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (retries > 0) {
      console.warn(`[RETRY] Retrying in ${delayMs}ms due to error:`, e);
      await new Promise((res) => setTimeout(res, delayMs));
      return retry(fn, retries - 1, delayMs * 2); // exponential backoff
    }
    throw e;
  }
}
