import { defineEventHandler, readBody, setResponseHeader, setResponseStatus } from "h3";
import { OAUTH_CLIENT_ID, exchangeCode, usableSecret } from "../../../src/lib/xai/oauth.ts";

export default defineEventHandler(async (event) => {
  if (event.method !== "POST") {
    setResponseStatus(event, 405);
    return "Method not allowed";
  }
  const secret = usableSecret(process.env.MCP_BEARER);
  const body = (await readBody(event)) as Record<string, unknown> | null;
  const code = typeof body?.code === "string" ? body.code : "";
  const verifier = typeof body?.code_verifier === "string" ? body.code_verifier : "";
  const redirectUri = typeof body?.redirect_uri === "string" ? body.redirect_uri : "";
  const clientId = typeof body?.client_id === "string" ? body.client_id : "";
  if (!secret || clientId !== OAUTH_CLIENT_ID) {
    setResponseStatus(event, 401);
    return { error: "invalid_client" };
  }
  const issued = exchangeCode({ secret, code, verifier, redirectUri });
  if (!issued) {
    setResponseStatus(event, 400);
    return { error: "invalid_grant" };
  }
  setResponseHeader(event, "content-type", "application/json");
  setResponseHeader(event, "cache-control", "no-store");
  return { access_token: issued.token, token_type: "Bearer", expires_in: issued.expiresIn, scope: "scripture" };
});
