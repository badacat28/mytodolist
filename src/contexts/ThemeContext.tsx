"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// 테마 타입 정의
export type ThemeMode = "dark" | "light";
export type ThemeColor = "red" | "blue" | "green" | "purple" | "orange";

interface ThemeContextType {
  mode: ThemeMode;
  color: ThemeColor;
  setMode: (mode: ThemeMode) => void;
  setColor: (color: ThemeColor) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// 색상 테마 정의
export const colorThemes: Record<ThemeColor, { primary: string; name: string }> = {
  red: { primary: "#e94560", name: "레드" },
  blue: { primary: "#4a90d9", name: "블루" },
  green: { primary: "#4ade80", name: "그린" },
  purple: { primary: "#a855f7", name: "퍼플" },
  orange: { primary: "#f97316", name: "오렌지" },
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [color, setColor] = useState<ThemeColor>("red");
  const [mounted, setMounted] = useState(false);

  // 초기 로드 시 저장된 테마 불러오기
  useEffect(() => {
    const savedMode = localStorage.getItem("theme-mode") as ThemeMode;
    const savedColor = localStorage.getItem("theme-color") as ThemeColor;

    if (savedMode) setMode(savedMode);
    if (savedColor) setColor(savedColor);
    setMounted(true);
  }, []);

  // 테마 변경 시 저장 및 적용
  useEffect(() => {
    if (!mounted) return;

    localStorage.setItem("theme-mode", mode);
    localStorage.setItem("theme-color", color);

    // HTML에 테마 클래스 적용
    const root = document.documentElement;
    root.setAttribute("data-mode", mode);
    root.setAttribute("data-color", color);
  }, [mode, color, mounted]);

  const toggleMode = () => {
    setMode((prev) => (prev === "dark" ? "light" : "dark"));
  };

  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ mode, color, setMode, setColor, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
