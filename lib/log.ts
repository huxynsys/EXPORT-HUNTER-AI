/** Log an error by name and message only: never request headers, bodies or keys. */
export function logError(scope: string, error: unknown): void {
  const name = error instanceof Error ? error.name : "Error";
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[${scope}] ${name}: ${message.slice(0, 300)}`);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
