import { defineEventHandler, getRequestHeader, readBody, setResponseHeader, setResponseStatus } from "h3";
import { guardMcp, handleMcp, mcpBody, quoteStored } from "../../../src/lib/xai/mcp-scripture.ts";
import { publicOrigin } from "../../../src/lib/xai/oauth.ts";

export default defineEventHandler(async (event) => {
  if (event.method !== "POST") {
    setResponseStatus(event, 405);
    return "Method not allowed";
  }
  const ip = getRequestHeader(event, "x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const access = guardMcp({
    authorization: getRequestHeader(event, "authorization") ?? null,
    ip,
    token: process.env.MCP_BEARER,
  });
  if (!access.ok) {
    setResponseStatus(event, access.status);
    if (access.status === 401) {
      const origin = publicOrigin(
        getRequestHeader(event, "x-forwarded-host") ?? getRequestHeader(event, "host"),
        getRequestHeader(event, "x-forwarded-proto"),
      );
      setResponseHeader(
        event,
        "www-authenticate",
        `Bearer realm="meta-grok", resource_metadata="${origin}/.well-known/oauth-protected-resource"`,
      );
    }
    return { error: access.message };
  }
  const result = await handleMcp(await readBody(event), quoteStored);
  setResponseStatus(event, result.status);
  const shaped = mcpBody(result.body, getRequestHeader(event, "accept") ?? null);
  if (shaped.payload === null) return null;
  setResponseHeader(event, "content-type", shaped.contentType);
  setResponseHeader(event, "cache-control", "no-cache");
  return shaped.payload;
});
