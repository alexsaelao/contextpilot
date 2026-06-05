import type { SessionRecord } from "@contextpilot/shared";
import type { SessionSummaryRecord } from "@contextpilot/shared";
import { SummaryRepository } from "../repositories/summaryRepository";

export class SummaryService {
  constructor(private readonly summaries: SummaryRepository) {}

  generateSummary(session: SessionRecord) {
    return {
      summary: [
        `Session: ${session.name}`,
        `Status: ${session.status}`,
        `Context usage: ${session.contextUsage}%`,
        `Total tokens: ${session.totalTokens.toLocaleString()}`,
        "Next actions: continue implementation with a fresh chat if needed.",
      ].join("\n"),
      continuationPrompt:
        "Continue the current work by carrying over architecture, open tasks, and any file paths mentioned in the summary.",
    };
  }

  latestBySession(sessionId: string) {
    return this.summaries.latestBySession(sessionId);
  }

  save(summary: SessionSummaryRecord) {
    this.summaries.upsert(summary);
  }
}
