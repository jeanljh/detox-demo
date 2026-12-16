export async function eventually<T>(
  assertion: () => Promise<T>,
  { timeout = 10_000, interval = 250 }: { timeout?: number; interval?: number } = {},
): Promise<T> {
  const deadline = Date.now() + timeout;
  let lastError: unknown;
  for (;;) {
    try {
      return await assertion();
    } catch (e) {
      lastError = e;
    }
    if (Date.now() >= deadline) {
      throw lastError instanceof Error
        ? new Error(`Condition not met within ${timeout}ms: ${lastError.message}`)
        : lastError;
    }
    await new Promise(r => setTimeout(r, interval));
  }
}
