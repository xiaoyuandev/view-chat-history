# AI 会话 Markdown 归档工具 PRD

## 1. 产品概述

### 1.1 产品定位

这是一个本地优先的 AI 会话归档工具，用于读取用户电脑上的 AI 编程助手会话记录，并将其转换为结构化、可检索、适合长期保存的 Markdown 文档。

产品应作为一个独立应用或命令行工具运行，不依赖特定插件平台。核心价值是帮助用户把分散在不同 AI 工具中的历史对话、代码片段、决策过程和工具输出沉淀为可管理的知识库。

### 1.2 目标用户

- 使用 Claude Code、Codex CLI 等 AI 编程工具的开发者。
- 希望将 AI 对话同步到 Obsidian、Logseq、Git 仓库或普通文件夹中的用户。
- 需要回溯历史问题分析、代码生成过程、调试记录和技术决策依据的个人或团队。

### 1.3 核心价值

- 将本地 JSONL 会话记录转换为可读 Markdown。
- 按来源、项目和时间自动整理归档目录。
- 支持增量同步，避免重复导出。
- 默认进行常见密钥脱敏，降低泄漏风险。
- 提供本地浏览和搜索能力，方便在导出前后查看会话内容。

## 2. 产品目标

### 2.1 MVP 目标

- 支持扫描 Claude Code 与 Codex CLI 的本地会话文件。
- 支持将会话解析为统一数据模型。
- 支持导出 Obsidian 友好的 Markdown 文件。
- 支持手动同步与增量跳过。
- 支持基础密钥脱敏。
- 支持本地会话浏览、筛选和搜索。

### 2.2 非目标

- MVP 不做云端同步。
- MVP 不存储用户会话到第三方服务。
- MVP 不提供团队权限管理。
- MVP 不做完整 DLP 或企业级合规审计。
- MVP 不尝试修改原始 AI 工具的会话文件。

## 3. 使用场景

### 3.1 开发者整理项目上下文

用户在多个项目中使用 AI 编程工具，希望将历史会话按项目自动归档到 Markdown 文件夹中，方便后续搜索、引用和复盘。

### 3.2 导出到 Obsidian 知识库

用户将输出目录设置为 Obsidian vault 下的某个目录。每次同步后，新的 AI 会话会自动出现在 Obsidian 中，并带有统一 front matter 和标签。

### 3.3 回溯历史调试过程

用户需要查找某次 bug 修复、命令执行或代码生成过程。通过本地浏览器按项目、来源或关键词搜索，快速定位会话，并打开对应 Markdown。

### 3.4 归档前检查敏感信息

用户在导出前通过本地浏览界面预览会话内容，确认密钥和 token 已被基础脱敏处理。

## 4. 功能需求

### 4.1 会话来源扫描

系统应支持扫描以下默认路径：

- `~/.claude/projects/**/*.jsonl`
- `~/.codex/sessions/**/*.jsonl`
- `~/.codex/archived_sessions/**/*.jsonl`

需求：

- 支持启用或禁用具体来源。
- 支持跳过 Codex 的 `session_index.jsonl`。
- 支持在路径不存在时静默跳过。
- 扫描结果应按稳定顺序输出。
- 后续版本可支持用户自定义扫描目录。

验收标准：

- 给定包含 Claude Code JSONL 的目录，系统能发现对应文件。
- 给定包含 Codex CLI JSONL 的目录，系统能发现对应文件。
- `session_index.jsonl` 不会被当作会话导出。

### 4.2 会话解析

系统应将不同来源的 JSONL 会话统一解析为标准会话模型。

标准会话字段：

- 来源。
- 来源标题。
- 会话 ID。
- 会话标题。
- 项目路径。
- 项目名称。
- 开始时间。
- 更新时间。
- 原始文件路径。
- 原始文件修改时间。
- 原始文件大小。
- 消息列表。
- 元数据。

消息字段：

- 角色：`user`、`assistant`、`system`、`tool`、`event`。
- 文本内容。
- 时间戳。
- 原始类型。
- 元数据。

解析规则：

- 支持 `sessionId`、`session_id`、`conversation_id` 等会话 ID 字段。
- 支持 `cwd`、`project_path`、`projectPath` 等项目路径字段。
- 支持 `title`、`summary` 作为标题来源。
- 支持 `timestamp`、`created_at`、`createdAt`、`time` 作为时间来源。
- 支持从 `message.content`、`payload.content`、数组内容和对象内容中提取正文。
- 无效 JSON 行不应中断整个会话解析，应记录忽略数量。
- 默认不导出 `system` 和 `event`，但用户可以开启。
- 默认导出工具调用；对象内容应渲染为 JSON 代码块。

验收标准：

- 能解析 Claude Code 基础 user/assistant 会话。
- 能解析 Codex CLI 基础 user/assistant 会话。
- 会话中存在坏 JSON 行时，其他有效消息仍能导出。
- 当关闭工具调用导出时，工具调用内容不出现在 Markdown 中。

### 4.3 Markdown 渲染

系统应将标准会话模型渲染为 Markdown 文件。

内容结构：

- YAML front matter。
- 一级标题。
- 按消息角色生成的二级标题。
- 消息时间戳。
- 消息正文。

front matter 应包含：

- `source`
- `session_id`
- `project`
- `project_path`
- `started_at`
- `updated_at`
- `raw_path`
- `tags`

默认标签：

- `ai/conversation`
- `local-archive`
- 来源 ID

验收标准：

- 生成的 Markdown 可被 Obsidian 正常识别。
- front matter 使用合法 YAML 字符串。
- user 和 assistant 消息按原顺序出现。
- 空内容消息有明确占位文案。

### 4.4 输出目录组织

系统应按来源、项目和时间组织输出文件。

默认目录结构：

```text
AI Conversations/
  Claude Code/
    <project>/
      <timestamp> <session-id> <title>.md
  Codex CLI/
    <project>/
      <timestamp> <session-id> <title>.md
```

文件名规则：

- 时间格式使用 ISO 时间派生的稳定字符串。
- 会话 ID 默认截取前 12 位。
- 文件名中非法路径字符应被替换。
- 项目名缺失时使用 `Unknown Project`。
- 标题缺失时使用 `Conversation`。

验收标准：

- 不同来源的会话进入不同目录。
- 不同项目的会话进入不同项目目录。
- 文件名不会包含操作系统非法路径字符。

### 4.5 增量同步

系统应维护本地导出索引，避免重复导出未变化会话。

索引文件：

```text
.ai-conversation-archive-index.json
```

索引字段：

- 来源。
- 会话 ID。
- 原始文件路径。
- 原始文件修改时间。
- 原始文件大小。
- 输出文件路径。
- 导出时间。
- 内容哈希。

同步规则：

- 如果索引中已有记录，且原始文件修改时间和大小未变化，并且输出文件仍存在，则跳过导出。
- 如果输出文件丢失，应重新导出。
- 如果关闭覆盖已有文件，且目标 Markdown 已存在，则跳过新导出。
- 同步结果应包含导出数、跳过数、失败数和失败详情。

验收标准：

- 首次同步会导出全部会话。
- 第二次同步未修改文件时会跳过。
- 删除某个输出 Markdown 后，再次同步会重新生成。
- 单个文件失败不影响其他文件继续处理。

### 4.6 密钥脱敏

系统应默认开启基础脱敏。

MVP 支持脱敏：

- OpenAI 风格 `sk-...`。
- `OPENAI_API_KEY=...`
- `ANTHROPIC_API_KEY=...`
- `GITHUB_TOKEN=...`
- `Bearer ...`
- GitHub token，如 `ghp_...`、`gho_...`、`ghu_...`、`ghs_...`、`ghr_...`。

需求：

- 用户可以关闭脱敏。
- 脱敏应作用于 Markdown 正文和标题。
- 本地浏览详情也应使用同一套脱敏规则。
- 文档中必须明确说明这不是完整 DLP。

验收标准：

- 命中规则的 token 在导出文件中显示为 `[redacted]`。
- 关闭脱敏后保留原始内容。

### 4.7 本地浏览器

产品应提供一个本地 Web 界面，方便查看、筛选和搜索会话。

核心页面：

- 会话列表。
- 会话详情。
- Markdown 预览。
- 同步结果提示。

列表能力：

- 按来源筛选。
- 按项目筛选。
- 关键词搜索。
- 显示更新时间、项目、来源、消息数、文件大小和摘要。
- 显示解析错误数量。

详情能力：

- 显示完整会话消息。
- 显示角色统计。
- 显示原始文件路径。
- 显示渲染后的 Markdown。

HTTP API：

- `GET /api/health`
- `GET /api/sessions`
- `GET /api/sessions/:id`
- `POST /api/sync`

验收标准：

- 用户可以在浏览器中看到本机会话列表。
- 用户可以通过来源、项目和关键词过滤会话。
- 用户可以查看单条会话详情和对应 Markdown。
- 用户可以在界面触发一次同步。

### 4.8 配置项

MVP 应支持以下配置：

- 是否启用归档。
- 输出目录。
- 是否包含 Claude Code。
- 是否包含 Codex CLI。
- 是否自动同步。
- 自动同步间隔。
- 是否包含系统事件。
- 是否包含工具调用。
- 是否启用密钥脱敏。
- 是否覆盖已有文件。

配置可通过配置文件、命令行参数或本地界面管理。MVP 可先支持配置文件和命令行参数，图形化配置作为后续增强。

## 5. 非功能需求

### 5.1 隐私

- 所有处理默认在本机完成。
- 不主动上传会话内容。
- 本地浏览器默认只监听 `127.0.0.1`。
- 文档中必须提示会话内容可能包含敏感信息。

### 5.2 稳定性

- 单个坏文件不能导致整体同步失败。
- 写文件应使用原子写入，避免生成半文件。
- 路径不存在时应安全跳过。
- 大量会话下仍应可完成同步。

### 5.3 性能

- MVP 支持至少 500 条会话的本地浏览。
- 增量同步应避免重复渲染未变化会话。
- 搜索和筛选可以先在内存中完成。

### 5.4 可维护性

- 会话来源发现、解析、渲染、同步、浏览服务应拆分为独立模块。
- 不同来源的解析规则应可扩展。
- 脱敏规则应集中管理。
- 输出格式应允许后续扩展为 JSON、HTML 或其他格式。

## 6. 数据模型

### 6.1 ConversationSession

```ts
interface ConversationSession {
  source: "claude-code" | "codex-cli";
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
}
```

### 6.2 ConversationMessage

```ts
interface ConversationMessage {
  role: "user" | "assistant" | "system" | "tool" | "event";
  text: string;
  timestamp: string;
  rawType: string;
  metadata?: Record<string, unknown>;
}
```

### 6.3 ExportState

```ts
interface ExportState {
  source: ConversationSession["source"];
  sessionId: string;
  rawPath: string;
  rawMtime: number;
  rawSize: number;
  outputPath: string;
  exportedAt: string;
  contentHash: string;
}
```

## 7. 用户流程

### 7.1 首次使用

1. 用户安装应用或 CLI。
2. 用户设置输出目录。
3. 用户选择要扫描的会话来源。
4. 用户执行首次同步。
5. 系统扫描本机会话、解析、脱敏并导出 Markdown。
6. 用户在文件夹或 Obsidian 中查看归档结果。

### 7.2 日常同步

1. 用户手动点击同步，或等待自动同步。
2. 系统读取索引。
3. 系统只导出新增或变化的会话。
4. 系统展示导出、跳过和失败数量。

### 7.3 本地浏览

1. 用户启动本地浏览器。
2. 系统展示会话列表和统计信息。
3. 用户按项目、来源或关键词筛选。
4. 用户打开会话详情。
5. 用户查看消息内容和 Markdown 预览。

## 8. MVP 里程碑

### Milestone 1：核心归档 CLI

- 完成来源扫描。
- 完成 JSONL 解析。
- 完成 Markdown 渲染。
- 完成输出路径生成。
- 完成基础脱敏。
- 完成手动同步。

### Milestone 2：增量同步与稳定性

- 完成导出索引。
- 完成跳过未变化会话。
- 完成失败项统计。
- 完成原子写入。
- 补齐核心单元测试。

### Milestone 3：本地浏览器

- 完成本地 HTTP 服务。
- 完成会话列表 API。
- 完成会话详情 API。
- 完成同步 API。
- 完成前端列表、筛选、搜索、详情和 Markdown 预览。

### Milestone 4：产品化打磨

- 增加配置文件。
- 增加安装和使用文档。
- 增加隐私说明。
- 增加错误提示。
- 增加跨平台路径验证。

## 9. 风险与待确认问题

- 不同版本的 Claude Code 和 Codex CLI 可能存在 JSONL 结构差异，需要持续补充样例。
- 正则脱敏无法保证覆盖所有敏感信息，需要在产品文案中明确风险。
- 大规模会话下，全量扫描和解析可能需要缓存或更精细的索引策略。
- 本地浏览器如果开放到非 localhost 地址，会带来隐私风险，默认必须限制为 `127.0.0.1`。
- Markdown 输出格式需要在可读性、信息完整性和 Obsidian 兼容性之间平衡。

## 10. 成功指标

- 首次同步成功率达到 95% 以上。
- 第二次同步能正确跳过未变化会话。
- 常见 API key 和 token 在默认配置下不会明文出现在导出结果中。
- 用户可以在 3 步内完成输出目录配置和首次同步。
- 用户可以通过浏览器在 5 秒内从 500 条会话中筛选出目标会话。
