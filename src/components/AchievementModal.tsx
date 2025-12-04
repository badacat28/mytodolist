"use client";

import { Achievement, UserAchievement } from "@/types";

interface AchievementModalProps {
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  isOpen: boolean;
  onClose: () => void;
}

export default function AchievementModal({
  achievements,
  userAchievements,
  isOpen,
  onClose,
}: AchievementModalProps) {
  if (!isOpen) return null;

  const unlockedIds = new Set(userAchievements.map((ua) => ua.achievement_id));

  const getRequirementText = (achievement: Achievement) => {
    switch (achievement.requirement_type) {
      case "total_completed":
        return `${achievement.requirement_value}개 퀘스트 완료`;
      case "streak":
        return `${achievement.requirement_value}일 연속 완료`;
      case "level":
        return `레벨 ${achievement.requirement_value} 달성`;
      case "category_complete":
        return `카테고리 ${achievement.requirement_value}개 완료`;
      default:
        return "";
    }
  };

  const unlockedAchievements = achievements.filter((a) => unlockedIds.has(a.id));
  const lockedAchievements = achievements.filter((a) => !unlockedIds.has(a.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.8)" }}
    >
      <div
        className="pixel-card p-6 w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto"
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
            ═══ 업적 ═══
          </h2>
          <p
            className="text-center text-sm mt-2"
            style={{ color: "var(--muted-foreground)" }}
          >
            {unlockedAchievements.length} / {achievements.length} 달성
          </p>
        </div>

        {/* 달성한 업적 */}
        {unlockedAchievements.length > 0 && (
          <div className="mb-6">
            <p
              className="text-sm font-bold mb-3"
              style={{ color: "var(--success)" }}
            >
              ▸ 달성한 업적
            </p>
            <ul className="space-y-2">
              {unlockedAchievements.map((achievement) => {
                const userAchievement = userAchievements.find(
                  (ua) => ua.achievement_id === achievement.id
                );
                return (
                  <li
                    key={achievement.id}
                    className="p-3 border-2"
                    style={{
                      borderColor: "var(--success)",
                      background: "rgba(74,222,128,0.1)",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{achievement.icon}</span>
                      <div className="flex-1">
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
                          {achievement.description}
                        </p>
                        <p
                          className="text-xs mt-1"
                          style={{ color: "var(--success)" }}
                        >
                          +{achievement.exp_reward} EXP 획득
                        </p>
                      </div>
                      <span
                        className="text-xs"
                        style={{ color: "var(--muted-foreground)" }}
                      >
                        {userAchievement?.unlocked_at
                          ? new Date(userAchievement.unlocked_at).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* 미달성 업적 */}
        {lockedAchievements.length > 0 && (
          <div>
            <p
              className="text-sm font-bold mb-3"
              style={{ color: "var(--muted-foreground)" }}
            >
              ▸ 미달성 업적
            </p>
            <ul className="space-y-2">
              {lockedAchievements.map((achievement) => (
                <li
                  key={achievement.id}
                  className="p-3 border-2"
                  style={{
                    borderColor: "var(--border)",
                    background: "var(--input-bg)",
                    opacity: 0.7,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl grayscale">{achievement.icon}</span>
                    <div className="flex-1">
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
                        {achievement.description}
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: "var(--primary)" }}
                      >
                        조건: {getRequirementText(achievement)}
                      </p>
                    </div>
                    <span
                      className="text-xs px-2 py-1 border-2"
                      style={{
                        borderColor: "var(--primary)",
                        color: "var(--primary)",
                      }}
                    >
                      +{achievement.exp_reward} EXP
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {achievements.length === 0 && (
          <div className="text-center py-8">
            <p style={{ color: "var(--muted-foreground)" }}>
              업적 데이터를 불러오는 중...
            </p>
          </div>
        )}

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
