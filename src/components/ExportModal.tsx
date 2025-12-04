"use client";

import { Todo, Category, UserStats, priorityInfo } from "@/types";

interface ExportModalProps {
  todos: Todo[];
  categories: Category[];
  userStats: UserStats | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ExportModal({
  todos,
  categories,
  userStats,
  isOpen,
  onClose,
}: ExportModalProps) {
  if (!isOpen) return null;

  const getCategoryName = (categoryId: string | undefined) => {
    if (!categoryId) return "없음";
    const category = categories.find((c) => c.id === categoryId);
    return category ? `${category.icon} ${category.name}` : "없음";
  };

  const exportAsJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      stats: userStats,
      categories,
      todos,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    downloadFile(blob, "todo-quest-backup.json");
  };

  const exportAsCSV = () => {
    const headers = ["제목", "설명", "우선순위", "마감일", "카테고리", "완료여부", "생성일"];
    const rows = todos.map((todo) => [
      `"${todo.title.replace(/"/g, '""')}"`,
      `"${(todo.description || "").replace(/"/g, '""')}"`,
      priorityInfo[todo.priority]?.label || todo.priority,
      todo.due_date ? new Date(todo.due_date).toLocaleDateString() : "",
      getCategoryName(todo.category_id),
      todo.completed ? "완료" : "진행중",
      new Date(todo.created_at).toLocaleDateString(),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const bom = "\uFEFF"; // UTF-8 BOM for Excel compatibility
    const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8" });
    downloadFile(blob, "todo-quest-export.csv");
  };

  const exportAsMarkdown = () => {
    const completedTodos = todos.filter((t) => t.completed);
    const activeTodos = todos.filter((t) => !t.completed);

    let md = `# TODO QUEST 내보내기\n\n`;
    md += `> 내보내기 날짜: ${new Date().toLocaleDateString()}\n\n`;

    if (userStats) {
      md += `## 📊 통계\n\n`;
      md += `- **레벨**: ${userStats.level}\n`;
      md += `- **경험치**: ${userStats.exp} EXP\n`;
      md += `- **총 완료**: ${userStats.total_completed}개\n`;
      md += `- **현재 스트릭**: ${userStats.current_streak}일\n`;
      md += `- **최장 스트릭**: ${userStats.longest_streak}일\n\n`;
    }

    md += `## 📋 진행중인 퀘스트 (${activeTodos.length}개)\n\n`;
    if (activeTodos.length === 0) {
      md += `_진행중인 퀘스트가 없습니다._\n\n`;
    } else {
      activeTodos.forEach((todo) => {
        md += `- [ ] **${todo.title}**`;
        md += ` [${priorityInfo[todo.priority]?.label || todo.priority}]`;
        if (todo.due_date) {
          md += ` 📅 ${new Date(todo.due_date).toLocaleDateString()}`;
        }
        md += `\n`;
        if (todo.description) {
          md += `  - ${todo.description}\n`;
        }
      });
      md += `\n`;
    }

    md += `## ✅ 완료한 퀘스트 (${completedTodos.length}개)\n\n`;
    if (completedTodos.length === 0) {
      md += `_완료한 퀘스트가 없습니다._\n\n`;
    } else {
      completedTodos.forEach((todo) => {
        md += `- [x] ~~${todo.title}~~\n`;
      });
    }

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    downloadFile(blob, "todo-quest-export.md");
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.8)" }}
    >
      <div
        className="pixel-card p-6 w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="border-b-2 pb-4 mb-6"
          style={{ borderColor: "var(--border)" }}
        >
          <h2
            className="text-xl font-bold text-center"
            style={{ color: "var(--foreground)" }}
          >
            ═══ 내보내기 ═══
          </h2>
        </div>

        <div className="space-y-3">
          <button
            onClick={exportAsJSON}
            className="w-full p-4 border-2 transition-all text-left"
            style={{
              borderColor: "var(--border)",
              background: "var(--input-bg)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
            }}
          >
            <p
              className="font-bold"
              style={{ color: "var(--foreground)" }}
            >
              📦 JSON (백업용)
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              전체 데이터를 JSON 형식으로 내보냅니다. 나중에 복원할 수 있습니다.
            </p>
          </button>

          <button
            onClick={exportAsCSV}
            className="w-full p-4 border-2 transition-all text-left"
            style={{
              borderColor: "var(--border)",
              background: "var(--input-bg)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
            }}
          >
            <p
              className="font-bold"
              style={{ color: "var(--foreground)" }}
            >
              📊 CSV (스프레드시트)
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              Excel이나 Google Sheets에서 열 수 있는 형식입니다.
            </p>
          </button>

          <button
            onClick={exportAsMarkdown}
            className="w-full p-4 border-2 transition-all text-left"
            style={{
              borderColor: "var(--border)",
              background: "var(--input-bg)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
            }}
          >
            <p
              className="font-bold"
              style={{ color: "var(--foreground)" }}
            >
              📝 Markdown
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              읽기 쉬운 마크다운 형식으로 내보냅니다.
            </p>
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 py-3 font-bold border-2 transition-all"
          style={{
            borderColor: "var(--border)",
            background: "var(--input-bg)",
            color: "var(--muted-foreground)",
          }}
        >
          닫기
        </button>
      </div>
    </div>
  );
}
