"use client";

import { useState } from "react";
import { Priority, priorityInfo, Category } from "@/types";

interface TodoAddFormProps {
  categories: Category[];
  onAdd: (todo: {
    title: string;
    description?: string;
    priority: Priority;
    due_date?: string;
    category_id?: string;
  }) => void;
}

export default function TodoAddForm({ categories, onAdd }: TodoAddFormProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      due_date: dueDate || undefined,
      category_id: categoryId || undefined,
    });

    // Reset form
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    setCategoryId("");
    setIsExpanded(false);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      priority: "medium",
    });

    setTitle("");
  };

  return (
    <div className="pixel-card p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-sm font-bold"
          style={{ color: "var(--primary)" }}
        >
          ▸ NEW QUEST
        </p>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs px-2 py-1 border-2 transition-all"
          style={{
            borderColor: "var(--border)",
            color: "var(--muted-foreground)",
          }}
        >
          {isExpanded ? "간단히 ▲" : "상세 ▼"}
        </button>
      </div>

      {!isExpanded ? (
        // 간단 입력 모드
        <form onSubmit={handleQuickAdd} className="flex gap-3">
          <input
            placeholder="새로운 퀘스트를 입력하세요..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="pixel-input flex-1 px-4 py-3 focus:outline-none"
            style={{ color: "var(--foreground)" }}
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="pixel-btn px-6 py-3 font-bold disabled:opacity-50"
          >
            ADD
          </button>
        </form>
      ) : (
        // 상세 입력 모드
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 제목 */}
          <input
            placeholder="퀘스트 제목"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="pixel-input w-full px-4 py-3 focus:outline-none"
            style={{ color: "var(--foreground)" }}
            required
          />

          {/* 설명 */}
          <textarea
            placeholder="상세 설명 (선택)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="pixel-input w-full px-4 py-3 focus:outline-none resize-none"
            style={{ color: "var(--foreground)" }}
          />

          {/* 우선순위 & 마감일 */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label
                className="block text-xs font-bold mb-2"
                style={{ color: "var(--muted-foreground)" }}
              >
                우선순위
              </label>
              <div className="flex gap-1">
                {(Object.keys(priorityInfo) as Priority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className="flex-1 py-2 text-sm font-bold transition-all"
                    style={{
                      borderWidth: "2px",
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
                    {priorityInfo[p].icon}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1">
              <label
                className="block text-xs font-bold mb-2"
                style={{ color: "var(--muted-foreground)" }}
              >
                마감일
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="pixel-input w-full px-3 py-2 focus:outline-none text-sm"
                style={{ color: "var(--foreground)" }}
              />
            </div>
          </div>

          {/* 카테고리 */}
          {categories.length > 0 && (
            <div>
              <label
                className="block text-xs font-bold mb-2"
                style={{ color: "var(--muted-foreground)" }}
              >
                카테고리
              </label>
              <div className="flex gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className="px-2 py-1 text-sm transition-all"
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
                    className="px-2 py-1 text-sm transition-all"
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

          {/* 버튼 */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setIsExpanded(false);
                setTitle("");
                setDescription("");
                setPriority("medium");
                setDueDate("");
                setCategoryId("");
              }}
              className="flex-1 py-3 font-bold border-2 transition-all"
              style={{
                borderColor: "var(--border)",
                background: "var(--input-bg)",
                color: "var(--muted-foreground)",
              }}
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="pixel-btn flex-1 py-3 font-bold disabled:opacity-50"
            >
              +{priorityInfo[priority].exp} EXP 퀘스트 추가
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
