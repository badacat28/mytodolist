import { useEffect, useCallback } from "react";

interface ShortcutHandlers {
  onNewTodo?: () => void;
  onSearch?: () => void;
  onToggleFilters?: () => void;
  onNavigateStats?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // 입력 중일 때는 단축키 비활성화
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        // ESC는 항상 작동
        if (e.key === "Escape" && handlers.onEscape) {
          handlers.onEscape();
        }
        return;
      }

      // Ctrl/Cmd + 키 조합
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "n":
            e.preventDefault();
            handlers.onNewTodo?.();
            break;
          case "k":
            e.preventDefault();
            handlers.onSearch?.();
            break;
        }
        return;
      }

      // 단일 키
      switch (e.key) {
        case "n":
        case "N":
          handlers.onNewTodo?.();
          break;
        case "/":
          e.preventDefault();
          handlers.onSearch?.();
          break;
        case "f":
        case "F":
          handlers.onToggleFilters?.();
          break;
        case "s":
        case "S":
          handlers.onNavigateStats?.();
          break;
        case "Escape":
          handlers.onEscape?.();
          break;
      }
    },
    [handlers]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
