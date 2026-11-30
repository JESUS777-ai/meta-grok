import { defineEventHandler, readBody, setResponseHeader, setResponseStatus } from "h3";
import { handleMcp, quoteStored } from "../../../src/lib/xai/mcp-scripture.ts";

export default defineEventHandler(async (event) => {
  if (event.method !== "POST") {
    setResponseStatus(event, 405);
    return "Method not allowed";
  }
  const result = await handleMcp(await readBody(event), quoteStored);
  setResponseStatus(event, result.status);
  if (result.body === null) return null;
  setResponseHeader(event, "content-type", "application/json");
  return result.body;
});
