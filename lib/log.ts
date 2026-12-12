/**
 * Log an error by name and the first line of its message only. SDK errors append
 * the request body on later lines, so this never logs bodies, headers or keys.
 */
export function logError(scope: string, error: unknown): void {
  const obj = error && typeof error === "object" ? (error as Record<string, unknown>) : null;
  const name =
    error instanceof Error ? error.name : typeof obj?.code === "string" ? obj.code : "Error";
  const message =
    error instanceof Error
      ? error.message
      : typeof obj?.message === "string"
        ? obj.message
        : String(error);
  console.error(`[${scope}] ${name}: ${message.split("\n")[0].slice(0, 300)}`);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
