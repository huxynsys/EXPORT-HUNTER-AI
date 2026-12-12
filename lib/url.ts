const MAX_URL_LENGTH = 2048;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/** True only for public http(s) URLs with a real domain name. */
export function isPublicHttpUrl(value: string): boolean {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_URL_LENGTH) {
    return false;
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  // Strip trailing dots so "localhost." and "intranet." can't slip past the checks.
  const host = url.hostname.toLowerCase().replace(/\.+$/, "");
  if (host === "localhost" || host.endsWith(".localhost")) return false;
  if (IPV4.test(host) || host.startsWith("[") || host.includes(":")) return false;
  if (!host.includes(".")) return false;
  return true;
}

/** Hostname without a leading "www.", used to dedupe buyers. */
export function hostKey(value: string): string | null {
  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}
