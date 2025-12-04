"use client";

import { useEffect, useState } from "react";
import { Achievement } from "@/types";

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export default function AchievementToast({
  achievement,
  onClose,
}: AchievementToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (achievement) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  if (!achievement) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-[100] transition-all duration-300 ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
    >
      <div
        className="pixel-card p-4 min-w-[300px]"
        style={{
          borderColor: "var(--success)",
          boxShadow: "0 0 20px rgba(74,222,128,0.3)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 flex items-center justify-center text-2xl"
            style={{
              background: "var(--success)",
            }}
          >
            {achievement.icon}
          </div>
          <div className="flex-1">
            <p
              className="text-xs font-bold"
              style={{ color: "var(--success)" }}
            >
              ★ 업적 달성! ★
            </p>
            <p
              className="font-bold"
              style={{ color: "var(--foreground)" }}
            >
              {achievement.name}
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              +{achievement.exp_reward} EXP 획득!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
