"use client";

import { Todo, priorityInfo, Category } from "@/types";

interface TodoItemProps {
  todo: Todo;
  category?: Category;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
}

export default function TodoItem({
  todo,
  category,
  onToggle,
  onEdit,
  onDelete,
}: TodoItemProps) {
  const priorityData = priorityInfo[todo.priority] || priorityInfo.medium;

  // 마감일 처리
  const getDueDateInfo = () => {
    if (!todo.due_date) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(todo.due_date);
    dueDate.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)}일 지남`, color: "var(--destructive)", icon: "⚠" };
    } else if (diffDays === 0) {
      return { text: "오늘 마감", color: "var(--destructive)", icon: "!" };
    } else if (diffDays === 1) {
      return { text: "내일 마감", color: "#fbbf24", icon: "⏰" };
    } else if (diffDays <= 3) {
      return { text: `${diffDays}일 후`, color: "#fbbf24", icon: "📅" };
    } else {
      const month = dueDate.getMonth() + 1;
      const day = dueDate.getDate();
      return { text: `${month}/${day}`, color: "var(--muted-foreground)", icon: "📅" };
    }
  };

  const dueDateInfo = getDueDateInfo();

  return (
    <li
      className="flex items-start gap-3 p-3 border-2 transition-all group"
      style={{
        borderColor: todo.completed ? "var(--success)" : "var(--border)",
        background: todo.completed ? "rgba(74,222,128,0.05)" : "transparent",
        borderLeftWidth: "4px",
        borderLeftColor: todo.completed ? "var(--success)" : priorityData.color,
      }}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id, todo.completed)}
        className="w-6 h-6 flex-shrink-0 flex items-center justify-center transition-all mt-0.5"
        style={{
          border: "3px solid",
          borderColor: todo.completed ? "var(--success)" : "var(--border)",
          background: todo.completed ? "var(--success)" : "var(--input-bg)",
        }}
      >
        {todo.completed && (
          <span
            className="text-sm font-bold"
            style={{ color: "var(--background)" }}
          >
            ✓
          </span>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Priority Badge */}
          <span
            className="text-xs px-1.5 py-0.5 font-bold"
            style={{
              background: `${priorityData.color}20`,
              color: priorityData.color,
              border: `1px solid ${priorityData.color}`,
            }}
          >
            {priorityData.icon} {priorityData.label}
          </span>

          {/* Category Badge */}
          {category && (
            <span
              className="text-xs px-1.5 py-0.5"
              style={{
                background: `${category.color}20`,
                color: category.color,
                border: `1px solid ${category.color}`,
              }}
            >
              {category.icon} {category.name}
            </span>
          )}

          {/* Due Date Badge */}
          {dueDateInfo && !todo.completed && (
            <span
              className="text-xs px-1.5 py-0.5"
              style={{
                color: dueDateInfo.color,
              }}
            >
              {dueDateInfo.icon} {dueDateInfo.text}
            </span>
          )}
        </div>

        {/* Title */}
        <p
          className={`mt-1 cursor-pointer ${todo.completed ? "line-through" : ""}`}
          style={{
            color: todo.completed ? "var(--success)" : "var(--foreground)",
          }}
          onClick={() => onToggle(todo.id, todo.completed)}
        >
          {todo.completed ? "✓ " : "▸ "}
          {todo.title}
        </p>

        {/* Description */}
        {todo.description && (
          <p
            className="text-sm mt-1"
            style={{
              color: "var(--muted-foreground)",
              opacity: todo.completed ? 0.6 : 1,
            }}
          >
            {todo.description}
          </p>
        )}

        {/* EXP Reward */}
        <p
          className="text-xs mt-2"
          style={{ color: "var(--muted-foreground)" }}
        >
          {todo.completed ? "획득: " : "보상: "}
          <span style={{ color: todo.completed ? "var(--success)" : priorityData.color }}>
            +{priorityData.exp} EXP
          </span>
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(todo)}
          className="px-2 py-1 text-xs font-bold border-2 transition-all"
          style={{
            color: "var(--primary)",
            borderColor: "var(--primary)",
            background: "transparent",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--primary)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--primary)";
          }}
        >
          EDIT
        </button>
        <button
          onClick={() => onDelete(todo.id)}
          className="px-2 py-1 text-xs font-bold border-2 transition-all"
          style={{
            color: "var(--destructive)",
            borderColor: "var(--destructive)",
            background: "transparent",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--destructive)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--destructive)";
          }}
        >
          DEL
        </button>
      </div>
    </li>
  );
}
