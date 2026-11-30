import { defineEventHandler, setResponseHeader, setResponseStatus } from "h3";
import { healthReport } from "../../../src/lib/health-report.ts";
import web from "../../../src/lib/bible/web.json" with { type: "json" };

export default defineEventHandler((event) => {
  if (event.method !== "GET") {
    setResponseStatus(event, 405);
    return "Method not allowed";
  }
  const report = healthReport({
    englishVerses: web.verses.length,
    greekChapters: 2,
    hebrewChapters: 2,
    mcpPublicUrl: null,
    boardWritesClosed: true,
  });
  setResponseStatus(event, report.ok ? 200 : 503);
  setResponseHeader(event, "content-type", "application/json");
  return report;
});
