import { defineEventHandler, getRequestHeader, setResponseHeader } from "h3";
import { publicOrigin } from "../../../src/lib/xai/oauth.ts";

export default defineEventHandler((event) => {
  const origin = publicOrigin(getRequestHeader(event, "x-forwarded-host") ?? getRequestHeader(event, "host"), getRequestHeader(event, "x-forwarded-proto"));
  setResponseHeader(event, "content-type", "application/json");
  return {
    issuer: origin,
    authorization_endpoint: `${origin}/oauth/authorize`,
    token_endpoint: `${origin}/oauth/token`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: ["scripture"],
  };
});
