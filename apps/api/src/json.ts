export function jsonResponse(res: import("express").Response, body: unknown, status = 200): void {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(status).json(body);
}

export function localized(value: unknown): { zh: string; en: string } {
  let v: unknown = value;
  if (typeof v === "string") {
    const raw = v;
    try {
      v = JSON.parse(raw) as unknown;
    } catch {
      return { zh: raw, en: raw };
    }
  }
  if (v && typeof v === "object" && "zh" in v && "en" in v) {
    const o = v as { zh: unknown; en: unknown };
    return { zh: String(o.zh ?? ""), en: String(o.en ?? "") };
  }
  return { zh: "", en: "" };
}

export function escapeLike(q: string): string {
  return q.replace(/[\\%_]/g, "\\$&");
}
