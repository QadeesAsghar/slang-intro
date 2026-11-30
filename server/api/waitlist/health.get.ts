import { defineEventHandler, setResponseHeader, setResponseStatus } from "h3";
import { getWaitlist } from "../../../src/lib/waitlist/db";
import { CONFIG } from "../../../src/lib/waitlist/security";

export default defineEventHandler(async (event) => {
  setResponseHeader(event, "Cache-Control", "no-store");
  try {
    const waitlist = await getWaitlist();
    await waitlist.estimatedDocumentCount();
    return { ok: true, powDifficulty: CONFIG.powDifficulty };
  } catch (err) {
    // Log the cause (message only, never the connection string) so a 503 here
    // shows up in Vercel's runtime logs as e.g. a paused cluster or bad auth.
    console.error("[waitlist] health check failed:", err instanceof Error ? err.message : err);
    setResponseStatus(event, 503);
    return { ok: false };
  }
});
