"use client";

import { useState } from "react";
import { useTheme, ThemeColor, colorThemes } from "@/contexts/ThemeContext";

const colorOptions: { color: ThemeColor; hex: string }[] = [
  { color: "red", hex: "#e94560" },
  { color: "blue", hex: "#4a90d9" },
  { color: "green", hex: "#4ade80" },
  { color: "purple", hex: "#a855f7" },
  { color: "orange", hex: "#f97316" },
];

export default function ThemeSwitcher() {
  const { mode, color, setColor, toggleMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {/* 토글 버튼 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pixel-btn px-3 py-2 text-white text-sm font-bold flex items-center gap-2"
      >
        <span>{mode === "dark" ? "🌙" : "☀️"}</span>
        <span>THEME</span>
      </button>

      {/* 드롭다운 메뉴 */}
      {isOpen && (
        <>
          {/* 배경 클릭 시 닫기 */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div
            className="absolute right-0 top-full mt-2 z-50 pixel-card p-4 min-w-[200px]"
            style={{ background: "var(--card)" }}
          >
            {/* 모드 선택 */}
            <div className="mb-4">
              <p
                className="text-sm font-bold mb-2"
                style={{ color: "var(--primary)" }}
              >
                ▸ MODE
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (mode !== "dark") toggleMode();
                  }}
                  className={`flex-1 py-2 px-3 text-sm font-bold border-2 transition-all ${
                    mode === "dark"
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] hover:border-[var(--primary)]"
                  }`}
                  style={{
                    borderColor: mode === "dark" ? "var(--primary)" : "var(--border)",
                    background: mode === "dark" ? "var(--primary)" : "transparent",
                    color: mode === "dark" ? "white" : "var(--foreground)",
                  }}
                >
                  🌙 DARK
                </button>
                <button
                  onClick={() => {
                    if (mode !== "light") toggleMode();
                  }}
                  className={`flex-1 py-2 px-3 text-sm font-bold border-2 transition-all`}
                  style={{
                    borderColor: mode === "light" ? "var(--primary)" : "var(--border)",
                    background: mode === "light" ? "var(--primary)" : "transparent",
                    color: mode === "light" ? "white" : "var(--foreground)",
                  }}
                >
                  ☀️ LIGHT
                </button>
              </div>
            </div>

            {/* 색상 선택 */}
            <div>
              <p
                className="text-sm font-bold mb-2"
                style={{ color: "var(--primary)" }}
              >
                ▸ COLOR
              </p>
              <div className="flex gap-2 justify-center">
                {colorOptions.map((opt) => (
                  <button
                    key={opt.color}
                    onClick={() => setColor(opt.color)}
                    className={`theme-color-btn ${color === opt.color ? "active" : ""}`}
                    style={{ background: opt.hex }}
                    title={colorThemes[opt.color].name}
                  />
                ))}
              </div>
              <p
                className="text-center text-xs mt-2"
                style={{ color: "var(--muted-foreground)" }}
              >
                {colorThemes[color].name}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
