import { defineEventHandler, getQuery, readBody, sendRedirect, setResponseHeader, setResponseStatus } from "h3";
import { OAUTH_CLIENT_ID, authorizePage, httpsRedirect, issueCode, publicOrigin, usableSecret } from "../../../src/lib/xai/oauth.ts";

function fieldsFrom(source: Record<string, unknown>): Record<string, string> {
  const names = ["client_id", "redirect_uri", "state", "response_type", "code_challenge", "code_challenge_method", "scope"];
  const fields: Record<string, string> = {};
  for (const name of names) {
    const value = source[name];
    if (typeof value === "string") fields[name] = value;
  }
  return fields;
}

export default defineEventHandler(async (event) => {
  const secret = usableSecret(process.env.MCP_BEARER);
  if (!secret) {
    setResponseStatus(event, 503);
    return "The connector secret is not configured.";
  }
  const source =
    event.method === "POST"
      ? fieldsFrom((((await readBody(event)) as Record<string, unknown> | null) ?? {}))
      : fieldsFrom(getQuery(event));
  const redirectUri = httpsRedirect(source.redirect_uri ?? "");
  const challenge = source.code_challenge ?? "";
  const method = source.code_challenge_method || "S256";
  if (source.client_id !== OAUTH_CLIENT_ID || source.response_type !== "code" || !redirectUri || !challenge || method !== "S256") {
    setResponseStatus(event, 400);
    return "The authorization request is missing a public client id, PKCE challenge, or https redirect.";
  }
  if (event.method === "GET") {
    setResponseHeader(event, "content-type", "text/html; charset=utf-8");
    return authorizePage(source);
  }
  if (event.method !== "POST") {
    setResponseStatus(event, 405);
    return "Method not allowed";
  }
  const code = issueCode({ secret, challenge, redirectUri });
  const target = new URL(redirectUri);
  target.searchParams.set("code", code);
  if (source.state) target.searchParams.set("state", source.state);
  return sendRedirect(event, target.toString(), 302);
});
