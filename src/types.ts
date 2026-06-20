export type SourceId = "claude-code" | "codex-cli";
export type MessageRole = "user" | "assistant" | "system" | "tool" | "event";
export type ThemePreference = "light" | "dark" | "system";

export interface ConversationMessage {
  role: MessageRole;
  text: string;
  timestamp: string;
  rawType: string;
  metadata?: Record<string, unknown>;
}

export interface ConversationSession {
  source: SourceId;
  sourceTitle: string;
  sessionId: string;
  title: string;
  projectPath: string;
  projectName: string;
  startedAt: string;
  updatedAt: string;
  rawPath: string;
  rawMtime: number;
  rawSize: number;
  messages: ConversationMessage[];
  metadata: Record<string, string>;
  parseErrors: number;
  summary: string;
  outputPath: string;
  exported: boolean;
  redacted: boolean;
}

export interface SyncResult {
  exported: number;
  skipped: number;
  failed: number;
  failures: Array<{
    path: string;
    reason: string;
  }>;
  completedAt: string;
}
