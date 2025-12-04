"use client";

import { useState } from "react";
import { Category } from "@/types";

interface CategoryManagerProps {
  categories: Category[];
  onAdd: (category: { name: string; color: string; icon: string }) => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const defaultIcons = ["📁", "💼", "🏠", "💪", "📚", "🎮", "🛒", "💰", "🎯", "⭐"];
const defaultColors = [
  "#e94560", "#4a90d9", "#4ade80", "#a855f7", "#f97316",
  "#fbbf24", "#ec4899", "#06b6d4", "#8b5cf6", "#84cc16"
];

export default function CategoryManager({
  categories,
  onAdd,
  onDelete,
  isOpen,
  onClose,
}: CategoryManagerProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(defaultColors[0]);
  const [icon, setIcon] = useState(defaultIcons[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({ name: name.trim(), color, icon });
    setName("");
    setColor(defaultColors[0]);
    setIcon(defaultIcons[0]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.8)" }}
    >
      <div
        className="pixel-card p-6 w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto"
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
            ═══ 카테고리 관리 ═══
          </h2>
        </div>

        {/* 새 카테고리 추가 */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 카테고리 이름
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="새 카테고리..."
              className="pixel-input w-full px-4 py-3 focus:outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>

          {/* 아이콘 선택 */}
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 아이콘
            </label>
            <div className="flex flex-wrap gap-2">
              {defaultIcons.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIcon(i)}
                  className="w-10 h-10 flex items-center justify-center text-lg transition-all"
                  style={{
                    border: "2px solid",
                    borderColor: icon === i ? "var(--primary)" : "var(--border)",
                    background: icon === i ? "var(--primary)" : "var(--input-bg)",
                  }}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          {/* 색상 선택 */}
          <div className="space-y-2">
            <label
              className="block text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              ▸ 색상
            </label>
            <div className="flex flex-wrap gap-2">
              {defaultColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-8 h-8 transition-all"
                  style={{
                    background: c,
                    border: "3px solid",
                    borderColor: color === c ? "var(--foreground)" : "transparent",
                    boxShadow: color === c ? "0 0 0 2px var(--background)" : "none",
                  }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="pixel-btn w-full py-3 font-bold disabled:opacity-50"
          >
            카테고리 추가
          </button>
        </form>

        {/* 기존 카테고리 목록 */}
        <div
          className="border-t-2 pt-4"
          style={{ borderColor: "var(--border)" }}
        >
          <p
            className="text-sm font-bold mb-3"
            style={{ color: "var(--primary)" }}
          >
            ▸ 카테고리 목록
          </p>
          {categories.length === 0 ? (
            <p
              className="text-sm text-center py-4"
              style={{ color: "var(--muted-foreground)" }}
            >
              카테고리가 없습니다
            </p>
          ) : (
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between p-3 border-2"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 flex items-center justify-center"
                      style={{ background: cat.color }}
                    >
                      {cat.icon}
                    </span>
                    <span style={{ color: "var(--foreground)" }}>{cat.name}</span>
                  </div>
                  <button
                    onClick={() => onDelete(cat.id)}
                    className="text-xs px-2 py-1 border-2 transition-all"
                    style={{
                      color: "var(--destructive)",
                      borderColor: "var(--destructive)",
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
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 닫기 버튼 */}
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
