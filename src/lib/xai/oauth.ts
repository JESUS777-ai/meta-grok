import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const OAUTH_CLIENT_ID = "meta-grok";
const CODE_MS = 5 * 60 * 1000;
const ACCESS_MS = 7 * 24 * 60 * 60 * 1000;

type Payload = { k: "a" | "c"; exp: number; ch?: string; ru?: string };

function b64(value: Buffer | string): string {
  const buffer = typeof value === "string" ? Buffer.from(value) : value;
  return buffer.toString("base64url");
}

function sign(payload: Payload, secret: string): string {
  const body = b64(JSON.stringify(payload));
  const sig = b64(createHmac("sha256", secret).update(body).digest());
  return `${body}.${sig}`;
}

function read(token: string, secret: string): Payload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = b64(createHmac("sha256", secret).update(body).digest());
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Payload;
    if ((parsed.k !== "a" && parsed.k !== "c") || typeof parsed.exp !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function usableSecret(secret: string | undefined): string | null {
  const value = secret?.trim() ?? "";
  return value.length >= 16 ? value : null;
}

export function issueCode(input: { secret: string; challenge: string; redirectUri: string; now?: number }): string {
  return sign(
    { k: "c", exp: (input.now ?? Date.now()) + CODE_MS, ch: input.challenge, ru: input.redirectUri },
    input.secret,
  );
}

export function issueAccessToken(secret: string, now = Date.now()): { token: string; expiresIn: number } {
  return { token: sign({ k: "a", exp: now + ACCESS_MS }, secret), expiresIn: Math.floor(ACCESS_MS / 1000) };
}

export function accessTokenValid(token: string, secret: string, now = Date.now()): boolean {
  const payload = read(token, secret);
  return payload?.k === "a" && payload.exp > now;
}

export function exchangeCode(input: {
  secret: string;
  code: string;
  verifier: string;
  redirectUri: string;
  now?: number;
}): { token: string; expiresIn: number } | null {
  const now = input.now ?? Date.now();
  const payload = read(input.code, input.secret);
  if (!payload || payload.k !== "c" || payload.exp <= now || payload.ru !== input.redirectUri || !payload.ch) return null;
  const digest = b64(createHash("sha256").update(input.verifier).digest());
  if (digest !== payload.ch) return null;
  return issueAccessToken(input.secret, now);
}

export function httpsRedirect(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function publicOrigin(host: string | null, proto: string | null): string {
  const name = (host ?? "meta-grok.vercel.app").split(",")[0]?.trim() || "meta-grok.vercel.app";
  const scheme = proto === "http" ? "http" : "https";
  return `${scheme}://${name}`;
}

export function authorizePage(fields: Record<string, string>): string {
  const hidden = Object.entries(fields)
    .map(([key, value]) => `<input type="hidden" name="${escapeHtml(key)}" value="${escapeHtml(value)}">`)
    .join("");
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Allow Meta-Grok</title></head><body style="font-family:sans-serif;background:#111;color:#eee;padding:24px"><h1>Allow Scripture lookup</h1><p>This lets your own Grok account quote stored Scripture from Meta-Grok. It does not install Meta-Grok for every Grok user, and it does not open the memory board.</p><form method="post">${hidden}<button type="submit" style="font-size:18px;padding:12px 18px">Allow</button></form></body></html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const amp = String.fromCharCode(38);
    if (char === "&") return `${amp}amp;`;
    if (char === "<") return `${amp}lt;`;
    if (char === ">") return `${amp}gt;`;
    if (char === '"') return `${amp}quot;`;
    return `${amp}#39;`;
  });
}
