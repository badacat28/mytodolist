"use client";

import { useState, useEffect } from "react";
import { Todo, Priority, priorityInfo, Category } from "@/types";

interface TodoEditModalProps {
  todo: Todo | null;
  categories: Category[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (todo: Partial<Todo>) => void;
}

export default function TodoEditModal({
  todo,
  categories,
  isOpen,
  onClose,
  onSave,
}: TodoEditModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description || "");
      setPriority(todo.priority || "medium");
      setDueDate(todo.due_date ? todo.due_date.split("T")[0] : "");
      setCategoryId(todo.category_id || "");
    }
  }, [todo]);

  if (!isOpen || !todo) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: todo.id,
      title,
      description: description || undefined,
      priority,
      due_date: dueDate || undefined,
      category_id: categoryId || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.8)" }}
    >
      <div
        className="pixel-card p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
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
            ═══ 퀘스트 수정 ═══
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 제목 */}
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 퀘스트 제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="pixel-input w-full px-4 py-3 focus:outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>

          {/* 설명 */}
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 상세 설명
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="pixel-input w-full px-4 py-3 focus:outline-none resize-none"
              style={{ color: "var(--foreground)" }}
              placeholder="퀘스트 상세 내용..."
            />
          </div>

          {/* 우선순위 */}
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 우선순위
            </label>
            <div className="flex gap-2">
              {(Object.keys(priorityInfo) as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className="flex-1 py-2 px-3 font-bold transition-all"
                  style={{
                    borderWidth: "3px",
                    borderStyle: "solid",
                    borderColor:
                      priority === p ? priorityInfo[p].color : "var(--border)",
                    background:
                      priority === p
                        ? `${priorityInfo[p].color}20`
                        : "var(--input-bg)",
                    color:
                      priority === p
                        ? priorityInfo[p].color
                        : "var(--muted-foreground)",
                  }}
                >
                  {priorityInfo[p].icon} {priorityInfo[p].label}
                </button>
              ))}
            </div>
            <p
              className="text-xs mt-1"
              style={{ color: "var(--muted-foreground)" }}
            >
              보상: +{priorityInfo[priority].exp} EXP
            </p>
          </div>

          {/* 카테고리 */}
          {categories.length > 0 && (
            <div className="space-y-2">
              <label
                className="block text-sm font-bold"
                style={{ color: "var(--primary)" }}
              >
                ▸ 카테고리
              </label>
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className="px-3 py-2 text-sm transition-all"
                  style={{
                    borderWidth: "2px",
                    borderStyle: "solid",
                    borderColor: !categoryId ? "var(--primary)" : "var(--border)",
                    background: !categoryId ? "var(--primary)" : "var(--input-bg)",
                    color: !categoryId ? "white" : "var(--muted-foreground)",
                  }}
                >
                  없음
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className="px-3 py-2 text-sm transition-all"
                    style={{
                      borderWidth: "2px",
                      borderStyle: "solid",
                      borderColor: categoryId === cat.id ? cat.color : "var(--border)",
                      background: categoryId === cat.id ? `${cat.color}20` : "var(--input-bg)",
                      color: categoryId === cat.id ? cat.color : "var(--muted-foreground)",
                    }}
                  >
                    {cat.icon} {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 마감일 */}
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 마감일
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="pixel-input w-full px-4 py-3 focus:outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>

          {/* 버튼 */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 font-bold transition-all"
              style={{
                borderWidth: "3px",
                borderStyle: "solid",
                borderColor: "var(--border)",
                background: "var(--input-bg)",
                color: "var(--muted-foreground)",
              }}
            >
              취소
            </button>
            <button type="submit" className="pixel-btn flex-1 py-3 font-bold">
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
