import type { ConversationSession, SyncResult } from "./types";

export const sessions: ConversationSession[] = [
  {
    source: "codex-cli",
    sourceTitle: "Codex CLI",
    sessionId: "sess_9c81a06e94b44578a20c",
    title: "React + Tailwind 工作台界面设计",
    projectPath: "/Users/yuanjunliang/Documents/workspace/profile/view-chat-history",
    projectName: "view-chat-history",
    startedAt: "2026-06-11T14:12:00+08:00",
    updatedAt: "2026-06-11T22:49:00+08:00",
    rawPath: "~/.codex/sessions/2026/06/11/session-9c81a06e.jsonl",
    rawMtime: 1781189340,
    rawSize: 184_320,
    parseErrors: 0,
    exported: true,
    redacted: true,
    summary:
      "围绕 PRD 设计本地会话浏览、同步结果、Markdown 预览和双主题设置。",
    outputPath:
      "AI Conversations/Codex CLI/view-chat-history/2026-06-11 sess_9c81a06e React Tailwind 工作台界面设计.md",
    metadata: {
      ignoredLines: "0",
      contentHash: "78c5429d",
      tags: "ai/conversation, local-archive, codex-cli",
    },
    messages: [
      {
        role: "user",
        text: "请根据 prd.md 产品文档设计整个项目的 UI 界面，要求简约清爽，功能交互清晰。",
        timestamp: "2026-06-11T14:12:00+08:00",
        rawType: "message",
      },
      {
        role: "assistant",
        text: "建议把产品作为本地开发者工作台处理，首屏聚焦会话列表、搜索筛选、同步状态和详情预览。",
        timestamp: "2026-06-11T14:15:31+08:00",
        rawType: "message",
      },
      {
        role: "tool",
        text: '{\n  "command": "python3 .codex/skills/ui-ux-pro-max/scripts/search.py",\n  "result": "Minimal, flat design, teal primary, orange CTA"\n}',
        timestamp: "2026-06-11T14:18:08+08:00",
        rawType: "tool_result",
      },
      {
        role: "assistant",
        text: "已补充 React + Tailwind CSS 和浅色/深色主题切换的设计约束。",
        timestamp: "2026-06-11T22:49:00+08:00",
        rawType: "message",
      },
    ],
  },
  {
    source: "claude-code",
    sourceTitle: "Claude Code",
    sessionId: "b6d4a2c1f0874d8e9240",
    title: "Obsidian Markdown 导出格式梳理",
    projectPath: "/Users/yuanjunliang/Projects/knowledge-base",
    projectName: "knowledge-base",
    startedAt: "2026-06-10T09:31:00+08:00",
    updatedAt: "2026-06-10T11:05:00+08:00",
    rawPath: "~/.claude/projects/knowledge-base/b6d4a2c1.jsonl",
    rawMtime: 1781089500,
    rawSize: 91_820,
    parseErrors: 1,
    exported: true,
    redacted: true,
    summary:
      "确认 YAML front matter、默认标签、消息角色标题和空消息占位文案。",
    outputPath:
      "AI Conversations/Claude Code/knowledge-base/2026-06-10 b6d4a2c1f087 Obsidian Markdown 导出格式梳理.md",
    metadata: {
      ignoredLines: "1",
      contentHash: "d1bb09ce",
      tags: "ai/conversation, local-archive, claude-code",
    },
    messages: [
      {
        role: "user",
        text: "希望 Markdown 能直接进入 Obsidian vault，front matter 要稳定。",
        timestamp: "2026-06-10T09:31:00+08:00",
        rawType: "message",
      },
      {
        role: "assistant",
        text: "front matter 应包含 source、session_id、project、project_path、started_at、updated_at、raw_path 和 tags。",
        timestamp: "2026-06-10T09:34:44+08:00",
        rawType: "message",
      },
      {
        role: "event",
        text: "Skipped one invalid JSONL row during parsing.",
        timestamp: "2026-06-10T11:05:00+08:00",
        rawType: "parse_warning",
      },
    ],
  },
  {
    source: "codex-cli",
    sourceTitle: "Codex CLI",
    sessionId: "sess_342c90d7a91445b182dd",
    title: "增量同步与索引策略",
    projectPath: "/Users/yuanjunliang/Projects/archive-core",
    projectName: "archive-core",
    startedAt: "2026-06-09T19:06:00+08:00",
    updatedAt: "2026-06-09T20:12:00+08:00",
    rawPath: "~/.codex/archived_sessions/2026/06/09/session-342c90d7.jsonl",
    rawMtime: 1781016720,
    rawSize: 63_412,
    parseErrors: 0,
    exported: false,
    redacted: true,
    summary:
      "通过 raw mtime、raw size、output path 和 content hash 避免重复导出。",
    outputPath:
      "AI Conversations/Codex CLI/archive-core/2026-06-09 sess_342c90d7a9 增量同步与索引策略.md",
    metadata: {
      ignoredLines: "0",
      contentHash: "a9193c87",
      tags: "ai/conversation, local-archive, codex-cli",
    },
    messages: [
      {
        role: "system",
        text: "System messages are hidden by default, but can be enabled in settings.",
        timestamp: "2026-06-09T19:06:00+08:00",
        rawType: "system",
      },
      {
        role: "user",
        text: "第二次同步不应该重复导出未变化的文件。",
        timestamp: "2026-06-09T19:08:27+08:00",
        rawType: "message",
      },
      {
        role: "assistant",
        text: "索引命中且输出文件仍存在时跳过；输出文件丢失时重新导出。",
        timestamp: "2026-06-09T20:12:00+08:00",
        rawType: "message",
      },
    ],
  },
  {
    source: "claude-code",
    sourceTitle: "Claude Code",
    sessionId: "c1a9374fc28f44ab970e",
    title: "密钥脱敏规则验证",
    projectPath: "/Users/yuanjunliang/Projects/security-notes",
    projectName: "security-notes",
    startedAt: "2026-06-08T15:42:00+08:00",
    updatedAt: "2026-06-08T16:10:00+08:00",
    rawPath: "~/.claude/projects/security-notes/c1a9374f.jsonl",
    rawMtime: 1780925400,
    rawSize: 44_906,
    parseErrors: 0,
    exported: true,
    redacted: true,
    summary:
      "验证 OpenAI、Anthropic、GitHub token 和 Bearer token 的基础脱敏。",
    outputPath:
      "AI Conversations/Claude Code/security-notes/2026-06-08 c1a9374fc28f 密钥脱敏规则验证.md",
    metadata: {
      ignoredLines: "0",
      contentHash: "ee54f122",
      tags: "ai/conversation, local-archive, claude-code",
    },
    messages: [
      {
        role: "user",
        text: "请检查导出结果中是否还保留 OPENAI_API_KEY=[redacted] 这种密钥。",
        timestamp: "2026-06-08T15:42:00+08:00",
        rawType: "message",
      },
      {
        role: "assistant",
        text: "默认导出和本地浏览都应使用同一套脱敏规则。需要在界面上说明这不是完整 DLP。",
        timestamp: "2026-06-08T16:10:00+08:00",
        rawType: "message",
      },
    ],
  },
];

export const mockSyncResult: SyncResult = {
  exported: 3,
  skipped: 18,
  failed: 1,
  completedAt: "2026-06-11T22:58:00+08:00",
  failures: [
    {
      path: "~/.codex/sessions/2026/06/11/session-corrupt.jsonl",
      reason: "File could not be parsed after reading valid JSONL rows.",
    },
  ],
};

export const markdownPreview = (session: ConversationSession) => `---
source: ${session.source}
session_id: ${session.sessionId}
project: ${session.projectName}
project_path: "${session.projectPath}"
started_at: ${session.startedAt}
updated_at: ${session.updatedAt}
raw_path: "${session.rawPath}"
tags:
  - ai/conversation
  - local-archive
  - ${session.source}
---

# ${session.title}

${session.messages
  .map(
    (message) => `## ${message.role}

${message.timestamp}

${message.text || "_Empty message_"}
`,
  )
  .join("\n")}`;
