// Server-side check: POST /v1/scrapes against https://example.com
const key = process.env.OLOSTEP_API_KEY;
if (!key) {
  console.error("OLOSTEP_API_KEY is empty. Save it in .env and rerun.");
  process.exit(1);
}
const res = await fetch("https://api.olostep.com/v1/scrapes", {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ url_to_scrape: "https://example.com", formats: ["markdown"] }),
});
const body = await res.json().catch(() => ({}));
console.log("HTTP", res.status);
console.log("Top-level keys:", Object.keys(body));
console.log(JSON.stringify(body, null, 2).slice(0, 800));
process.exit(res.ok ? 0 : 1);
