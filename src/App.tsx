import {
  Archive,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  MessageSquare,
  Moon,
  PanelLeft,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  TerminalSquare,
  UserRound,
  WandSparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { markdownPreview, mockSyncResult, sessions } from "./data";
import type {
  ConversationMessage,
  ConversationSession,
  MessageRole,
  SyncResult,
  ThemePreference,
} from "./types";

const roleLabels: Record<MessageRole, string> = {
  user: "User",
  assistant: "Assistant",
  system: "System",
  tool: "Tool",
  event: "Event",
};

const roleIcons: Record<MessageRole, typeof UserRound> = {
  user: UserRound,
  assistant: WandSparkles,
  system: Settings,
  tool: TerminalSquare,
  event: MessageSquare,
};

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getInitialTheme(): ThemePreference {
  const saved = localStorage.getItem("archive-theme");
  if (saved === "light" || saved === "dark" || saved === "system") {
    return saved;
  }
  return "system";
}

function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function formatShortTime(value: string) {
  const date = new Date(value);
  const now = new Date("2026-06-11T23:59:00+08:00");
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.max(1, Math.round(diffMs / 60_000));

  if (diffMinutes < 60) return `${diffMinutes} 分`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} 小时`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays} 天`;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function App() {
  const [theme, setTheme] = useState<ThemePreference>(getInitialTheme);
  const [sidebarPinned, setSidebarPinned] = useState(true);
  const [sidebarPreview, setSidebarPreview] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [query, setQuery] = useState("");
  const [activeProject, setActiveProject] = useState(sessions[0]?.projectName ?? "");
  const [selectedId, setSelectedId] = useState(sessions[0]?.sessionId ?? "");
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const sidebarVisible = sidebarPinned || sidebarPreview;

  useEffect(() => {
    const applyTheme = () => {
      const resolved = theme === "system" ? getSystemTheme() : theme;
      document.documentElement.classList.toggle("dark", resolved === "dark");
      document.documentElement.dataset.theme = theme;
      localStorage.setItem("archive-theme", theme);
    };

    applyTheme();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  const projects = useMemo(() => {
    const grouped = new Map<string, ConversationSession[]>();
    sessions.forEach((session) => {
      const existing = grouped.get(session.projectName) ?? [];
      grouped.set(session.projectName, [...existing, session]);
    });

    return Array.from(grouped.entries()).map(([name, projectSessions]) => ({
      name,
      sessions: projectSessions.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    }));
  }, []);

  const visibleProjects = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return projects;

    return projects
      .map((project) => ({
        ...project,
        sessions: project.sessions.filter((session) =>
          [
            session.title,
            session.summary,
            session.projectName,
            session.projectPath,
            session.sourceTitle,
          ]
            .join(" ")
            .toLowerCase()
            .includes(trimmed),
        ),
      }))
      .filter(
        (project) =>
          project.name.toLowerCase().includes(trimmed) ||
          project.sessions.length > 0,
      );
  }, [projects, query]);

  const selectedSession =
    sessions.find((session) => session.sessionId === selectedId) ?? sessions[0];

  useEffect(() => {
    if (!visibleProjects.some((project) => project.name === activeProject)) {
      setActiveProject(visibleProjects[0]?.name ?? "");
    }
  }, [activeProject, visibleProjects]);

  const selectProject = (projectName: string) => {
    setActiveProject(projectName);
    const firstSession = sessions.find((session) => session.projectName === projectName);
    if (firstSession) setSelectedId(firstSession.sessionId);
  };

  const runSync = () => {
    if (syncing) return;
    setSyncing(true);
    window.setTimeout(() => {
      setSyncResult(mockSyncResult);
      setSyncing(false);
    }, 850);
  };

  const startSidebarResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = sidebarWidth;

    const stopResize = () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", stopResize);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    const onPointerMove = (moveEvent: PointerEvent) => {
      const nextWidth = startWidth + moveEvent.clientX - startX;
      if (nextWidth < 132) {
        setSidebarPinned(false);
        setSidebarPreview(false);
        stopResize();
        return;
      }

      setSidebarPinned(true);
      setSidebarPreview(false);
      setSidebarWidth(Math.min(520, Math.max(240, nextWidth)));
    };

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", stopResize);
  };

  return (
    <div className="h-screen overflow-hidden bg-zinc-100 text-zinc-950 antialiased transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      {!sidebarVisible && (
        <div
          aria-hidden="true"
          onMouseEnter={() => setSidebarPreview(true)}
          className="fixed inset-y-0 left-0 z-30 w-3 cursor-e-resize bg-transparent"
        />
      )}

      <div className="relative flex h-full min-w-0">
        <aside
          style={{ width: sidebarWidth }}
          onMouseLeave={() => {
            if (!sidebarPinned) setSidebarPreview(false);
          }}
          className={cn(
            "fixed inset-y-0 left-0 z-40 flex min-w-0 shrink-0 flex-col border-r border-zinc-200 bg-zinc-100 transition-transform duration-150 dark:border-zinc-800 dark:bg-zinc-900",
            sidebarPinned && "md:relative md:translate-x-0",
            !sidebarPinned && "shadow-2xl shadow-zinc-950/20 dark:shadow-zinc-950/50",
            sidebarVisible ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SidebarHeader />
          <ActionNav
            query={query}
            syncing={syncing}
            theme={theme}
            onQueryChange={setQuery}
            onRunSync={runSync}
            onThemeChange={setTheme}
          />
          <ProjectTree
            activeProject={activeProject}
            projects={visibleProjects}
            selectedId={selectedId}
            onSelectProject={selectProject}
            onSelectSession={(session) => {
              setSelectedId(session.sessionId);
              setActiveProject(session.projectName);
              if (!sidebarPinned || window.innerWidth < 768) {
                setSidebarPinned(false);
                setSidebarPreview(false);
              }
            }}
          />
          <SidebarFooter syncResult={syncResult} />
          <div
            role="separator"
            aria-orientation="vertical"
            title="拖拽调整侧栏宽度，拖到最左侧隐藏"
            onPointerDown={startSidebarResize}
            className={cn(
              "absolute inset-y-0 right-[-4px] z-50 w-2 cursor-col-resize touch-none transition-colors hover:bg-teal-500/40",
              sidebarVisible ? "hidden md:block" : "hidden",
            )}
          />
        </aside>

        {sidebarVisible && !sidebarPinned && (
          <button
            type="button"
            aria-label="关闭侧边栏"
            className="fixed inset-0 z-30 cursor-pointer bg-zinc-950/30 md:hidden"
            onClick={() => setSidebarPreview(false)}
          />
        )}

        <main className="flex min-w-0 flex-1 flex-col bg-white dark:bg-[#111111]">
          <ReaderHeader
            session={selectedSession}
            sidebarVisible={sidebarVisible}
            onToggleSidebar={() => {
              setSidebarPinned((current) => !current);
              setSidebarPreview(false);
            }}
          />
          <MarkdownReader session={selectedSession} />
        </main>
      </div>
    </div>
  );
}

function SidebarHeader() {
  return (
    <div className="flex h-14 shrink-0 items-center gap-4 px-4">
      <div className="flex gap-2" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-red-500" />
        <span className="h-3 w-3 rounded-full bg-amber-400" />
        <span className="h-3 w-3 rounded-full bg-emerald-500" />
      </div>
      <div className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-600 dark:text-zinc-400">
        AI Archive
      </div>
    </div>
  );
}

function ActionNav({
  query,
  syncing,
  theme,
  onQueryChange,
  onRunSync,
  onThemeChange,
}: {
  query: string;
  syncing: boolean;
  theme: ThemePreference;
  onQueryChange: (query: string) => void;
  onRunSync: () => void;
  onThemeChange: (theme: ThemePreference) => void;
}) {
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <div className="space-y-1 px-3 pb-4">
      <button
        type="button"
        className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
        新对话
      </button>
      <label className="relative block">
        <span className="sr-only">搜索项目或会话</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
          aria-hidden="true"
        />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="搜索"
          className="h-10 w-full rounded-md border-0 bg-transparent pl-10 pr-3 text-sm font-medium text-zinc-800 outline-none transition-colors placeholder:text-zinc-500 hover:bg-zinc-200 focus:bg-zinc-200 focus:ring-2 focus:ring-teal-500 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
        />
      </label>
      <button
        type="button"
        onClick={onRunSync}
        disabled={syncing}
        className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <RefreshCw
          className={cn("h-4 w-4 shrink-0", syncing && "animate-spin")}
          aria-hidden="true"
        />
        {syncing ? "同步中" : "同步"}
      </button>
      <button
        type="button"
        onClick={() => onThemeChange(nextTheme)}
        className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        {theme === "dark" ? "浅色模式" : "深色模式"}
      </button>
    </div>
  );
}

function ProjectTree({
  activeProject,
  projects,
  selectedId,
  onSelectProject,
  onSelectSession,
}: {
  activeProject: string;
  projects: Array<{ name: string; sessions: ConversationSession[] }>;
  selectedId: string;
  onSelectProject: (projectName: string) => void;
  onSelectSession: (session: ConversationSession) => void;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
      <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-normal text-zinc-500 dark:text-zinc-500">
        项目
      </div>

      {projects.length === 0 ? (
        <div className="mx-3 rounded-md border border-dashed border-zinc-300 p-4 text-sm leading-6 text-zinc-500 dark:border-zinc-700">
          没有匹配的项目或会话
        </div>
      ) : (
        <div className="space-y-1">
          {projects.map((project) => {
            const expanded = project.name === activeProject;
            return (
              <div key={project.name}>
                <button
                  type="button"
                  onClick={() => onSelectProject(project.name)}
                  className={cn(
                    "flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500",
                    expanded
                      ? "bg-zinc-200 text-zinc-950 dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-700 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800",
                  )}
                >
                  {expanded ? (
                    <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1 truncate">{project.name}</span>
                  <span className="text-xs text-zinc-500">{project.sessions.length}</span>
                </button>

                {expanded && (
                  <div className="mt-1 space-y-1 pl-5">
                    {project.sessions.map((session) => (
                      <SessionRow
                        key={session.sessionId}
                        active={selectedId === session.sessionId}
                        session={session}
                        onClick={() => onSelectSession(session)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SessionRow({
  active,
  session,
  onClick,
}: {
  active: boolean;
  session: ConversationSession;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500",
        active
          ? "bg-zinc-300 text-zinc-950 dark:bg-zinc-700 dark:text-white"
          : "text-zinc-700 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800",
      )}
    >
      <span className="min-w-0 truncate font-medium">{session.title}</span>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        {formatShortTime(session.updatedAt)}
      </span>
      <span className="col-span-2 min-w-0 truncate text-xs text-zinc-500 dark:text-zinc-500">
        {session.sourceTitle} · {session.summary}
      </span>
    </button>
  );
}

function SidebarFooter({ syncResult }: { syncResult: SyncResult | null }) {
  return (
    <div className="shrink-0 border-t border-zinc-200 p-3 dark:border-zinc-800">
      {syncResult && (
        <div
          role="status"
          className="mb-3 rounded-md bg-zinc-200 px-3 py-2 text-xs leading-5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
        >
          <div className="mb-1 flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            同步完成
          </div>
          导出 {syncResult.exported}，跳过 {syncResult.skipped}，失败{" "}
          {syncResult.failed}
        </div>
      )}
      <button
        type="button"
        className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
        设置
      </button>
    </div>
  );
}

function ReaderHeader({
  session,
  sidebarVisible,
  onToggleSidebar,
}: {
  session: ConversationSession;
  sidebarVisible: boolean;
  onToggleSidebar: () => void;
}) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-3 dark:border-zinc-800 dark:bg-[#111111] sm:px-4">
      <button
        type="button"
        aria-label={sidebarVisible ? "隐藏侧边栏" : "显示侧边栏"}
        title={sidebarVisible ? "隐藏侧边栏" : "显示侧边栏"}
        onClick={onToggleSidebar}
        className={cn(
          "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-zinc-300 dark:hover:bg-zinc-800",
          sidebarVisible && "bg-zinc-100 dark:bg-zinc-800",
        )}
      >
        <PanelLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-semibold">
          {session.title}
        </h1>
        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
          {session.projectName} / {session.sourceTitle} / {formatDateTime(session.updatedAt)}
        </p>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <button
          type="button"
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          复制
        </button>
        <button
          type="button"
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          打开
        </button>
      </div>
    </header>
  );
}

function MarkdownReader({ session }: { session: ConversationSession }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <article className="mx-auto max-w-3xl px-5 py-6 sm:px-7 lg:px-10 lg:py-7">
        <div className="mb-5 flex flex-wrap gap-1.5">
          <MetaPill icon={Archive} label={session.sourceTitle} />
          <MetaPill icon={Folder} label={session.projectName} />
          <MetaPill icon={ShieldCheck} label={session.redacted ? "已脱敏" : "未脱敏"} />
          <MetaPill icon={FileText} label={formatBytes(session.rawSize)} />
        </div>

        <h2 className="mb-2 text-xl font-semibold leading-snug tracking-normal text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          {session.title}
        </h2>
        <p className="mb-5 max-w-3xl text-[14px] leading-6 text-zinc-600 dark:text-zinc-300">
          {session.summary}
        </p>

        <section className="mb-6 rounded-md border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              Markdown front matter
            </h3>
            <ChevronDown className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          </div>
          <pre className="max-w-full overflow-x-auto text-xs leading-5 text-zinc-600 dark:text-zinc-300">
            <code>{frontMatter(session)}</code>
          </pre>
        </section>

        <div className="space-y-6">
          {session.messages.map((message, index) => (
            <MarkdownMessage
              key={`${message.timestamp}-${index}`}
              message={message}
            />
          ))}
        </div>

        <section className="mt-8 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <h3 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Raw Markdown
          </h3>
          <pre className="max-h-72 max-w-full overflow-auto rounded-md bg-zinc-950 p-3 text-xs leading-5 text-zinc-100">
            <code>{markdownPreview(session)}</code>
          </pre>
        </section>
      </article>
    </div>
  );
}

function MetaPill({
  icon: Icon,
  label,
}: {
  icon: typeof Archive;
  label: string;
}) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}

function MarkdownMessage({ message }: { message: ConversationMessage }) {
  const Icon = roleIcons[message.role];
  const isCode =
    message.role === "tool" ||
    message.text.trim().startsWith("{") ||
    message.text.trim().startsWith("[");

  return (
    <section>
      <div className="mb-2 flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {roleLabels[message.role]}
        </h3>
        <time className="text-xs">{formatDateTime(message.timestamp)}</time>
      </div>

      {isCode ? (
        <pre className="max-w-full overflow-x-auto rounded-md bg-zinc-950 p-3 text-xs leading-5 text-zinc-100">
          <code>{message.text || "_Empty message_"}</code>
        </pre>
      ) : (
        <p className="whitespace-pre-wrap break-words text-[14px] leading-6 text-zinc-800 dark:text-zinc-100">
          {message.text || "_Empty message_"}
        </p>
      )}
    </section>
  );
}

function frontMatter(session: ConversationSession) {
  return `source: ${session.source}
session_id: ${session.sessionId}
project: ${session.projectName}
project_path: "${session.projectPath}"
started_at: ${session.startedAt}
updated_at: ${session.updatedAt}
raw_path: "${session.rawPath}"
tags:
  - ai/conversation
  - local-archive
  - ${session.source}`;
}
