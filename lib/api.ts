/** Browser-side helper: POST JSON to our own API routes. Never talks to Olostep directly. */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

export async function postJson<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const error =
        json && typeof json === "object" && "error" in json && typeof json.error === "string"
          ? json.error
          : `Request failed (${res.status})`;
      return { ok: false, error };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Network error, check your connection" };
  }
}
