import { defineEventHandler, getRequestHeader, setResponseHeader } from "h3";
import { publicOrigin } from "../../../src/lib/xai/oauth.ts";

export default defineEventHandler((event) => {
  const origin = publicOrigin(getRequestHeader(event, "x-forwarded-host") ?? getRequestHeader(event, "host"), getRequestHeader(event, "x-forwarded-proto"));
  setResponseHeader(event, "content-type", "application/json");
  return {
    resource: `${origin}/api/mcp`,
    authorization_servers: [origin],
    bearer_methods_supported: ["header"],
    scopes_supported: ["scripture"],
  };
});
