import { SCRIPTURE_TOOL } from "./xai/scripture-tool.ts";

/** The scripture tool contract that can be checked without xAI deployment access. */
export function localScriptureContract(): {
  ready: boolean;
  name: string;
  refusesInvention: boolean;
  queryOnly: boolean;
} {
  const required = SCRIPTURE_TOOL.parameters.required;
  const queryOnly = required.length === 1 && required[0] === "query" && SCRIPTURE_TOOL.parameters.additionalProperties === false;
  const refusesInvention = SCRIPTURE_TOOL.description.includes("Never invent a verse");
  return {
    ready: SCRIPTURE_TOOL.name === "quote_scripture" && queryOnly && refusesInvention,
    name: SCRIPTURE_TOOL.name,
    refusesInvention,
    queryOnly,
  };
}

/** This website's board is never handed to Grok as user memory. */
export function exportAsGrokMemory(): { exported: false; reason: string } {
  return {
    exported: false,
    reason: "This website's board is not Grok user memory.",
  };
}
