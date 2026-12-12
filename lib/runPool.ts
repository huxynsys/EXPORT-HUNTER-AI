/** Run `worker` over `items` with at most `limit` in flight. Resolves when all settle. */
export async function runPool<T>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<void>,
): Promise<void> {
  let next = 0;
  const lanes = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (next < items.length) {
      const index = next++;
      try {
        await worker(items[index], index);
      } catch {
        // A failed item must not stop the others; workers report their own errors.
      }
    }
  });
  await Promise.all(lanes);
}
