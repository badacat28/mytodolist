"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  UserStats,
  DailyStats,
  Achievement,
  UserAchievement,
  calculateLevel,
  getExpProgress,
} from "@/types";
import { User } from "@supabase/supabase-js";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export default function StatsPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserStats = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("user_stats")
      .select("*")
      .eq("user_id", userId)
      .single();
    setUserStats(data);
  }, [supabase]);

  const fetchDailyStats = useCallback(async (userId: string) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data } = await supabase
      .from("daily_stats")
      .select("*")
      .eq("user_id", userId)
      .gte("date", thirtyDaysAgo.toISOString().split("T")[0])
      .order("date", { ascending: true });

    setDailyStats(data || []);
  }, [supabase]);

  const fetchAchievements = useCallback(async () => {
    const { data } = await supabase
      .from("achievements")
      .select("*")
      .order("requirement_value", { ascending: true });
    setAchievements(data || []);
  }, [supabase]);

  const fetchUserAchievements = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("user_achievements")
      .select("*")
      .eq("user_id", userId);
    setUserAchievements(data || []);
  }, [supabase]);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUser(user);
      await Promise.all([
        fetchUserStats(user.id),
        fetchDailyStats(user.id),
        fetchAchievements(),
        fetchUserAchievements(user.id),
      ]);
      setIsLoading(false);
    };

    checkUser();
  }, [supabase, router, fetchUserStats, fetchDailyStats, fetchAchievements, fetchUserAchievements]);

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}
      >
        <div className="text-center">
          <p className="text-xl blink" style={{ color: "var(--primary)" }}>
            LOADING...
          </p>
        </div>
      </div>
    );
  }

  const currentLevel = userStats ? calculateLevel(userStats.exp) : 1;
  const expProgress = userStats ? getExpProgress(userStats.exp) : { current: 0, required: 100, percentage: 0 };
  const unlockedIds = new Set(userAchievements.map((ua) => ua.achievement_id));

  // 최근 7일 통계
  const last7Days = dailyStats.slice(-7);
  const totalCompletedLast7Days = last7Days.reduce((sum, d) => sum + d.completed_count, 0);
  const totalExpLast7Days = last7Days.reduce((sum, d) => sum + d.exp_earned, 0);

  // 가장 많이 완료한 날
  const bestDay = dailyStats.length > 0
    ? dailyStats.reduce((best, current) =>
        current.completed_count > best.completed_count ? current : best
      )
    : null;

  // 히트맵 데이터 (최근 30일)
  const generateHeatmapData = () => {
    const today = new Date();
    const data: { date: string; count: number }[] = [];
    const statsMap = new Map(dailyStats.map((d) => [d.date, d.completed_count]));

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      data.push({
        date: dateStr,
        count: statsMap.get(dateStr) || 0,
      });
    }
    return data;
  };

  const heatmapData = generateHeatmapData();

  const getHeatmapColor = (count: number) => {
    if (count === 0) return "var(--input-bg)";
    if (count <= 2) return "rgba(74,222,128,0.3)";
    if (count <= 5) return "rgba(74,222,128,0.5)";
    if (count <= 10) return "rgba(74,222,128,0.7)";
    return "var(--success)";
  };

  return (
    <div
      className="min-h-screen py-8 px-4"
      style={{ background: "var(--background)" }}
    >
      <div
        className="fixed inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(var(--primary) 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative max-w-2xl mx-auto">
        {/* Header */}
        <div className="pixel-card p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1
                className="text-2xl font-bold pixel-text"
                style={{ color: "var(--primary)" }}
              >
                📊 STATS
              </h1>
              <p
                className="text-sm mt-1"
                style={{ color: "var(--muted-foreground)" }}
              >
                ▸ {user?.email}
              </p>
            </div>
            <div className="flex gap-2">
              <ThemeSwitcher />
              <button
                onClick={() => router.push("/todos")}
                className="pixel-btn px-4 py-2 text-sm font-bold"
              >
                BACK
              </button>
            </div>
          </div>
        </div>

        {/* Level Card */}
        <div className="pixel-card p-4 mb-4">
          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 flex items-center justify-center text-3xl font-bold"
              style={{
                background: "var(--primary)",
                color: "white",
              }}
            >
              {currentLevel}
            </div>
            <div className="flex-1">
              <p
                className="text-sm font-bold"
                style={{ color: "var(--primary)" }}
              >
                LEVEL
              </p>
              <div
                className="h-4 border-2 mt-2"
                style={{
                  background: "var(--input-bg)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${expProgress.percentage}%`,
                    background: `linear-gradient(90deg, var(--primary), var(--primary-light))`,
                  }}
                />
              </div>
              <p
                className="text-xs mt-1"
                style={{ color: "var(--muted-foreground)" }}
              >
                {userStats?.exp || 0} EXP ({expProgress.current}/{expProgress.required})
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="pixel-card p-4 text-center">
            <p
              className="text-3xl font-bold"
              style={{ color: "var(--success)" }}
            >
              {userStats?.total_completed || 0}
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              총 완료
            </p>
          </div>
          <div className="pixel-card p-4 text-center">
            <p
              className="text-3xl font-bold"
              style={{ color: "#fbbf24" }}
            >
              🔥 {userStats?.current_streak || 0}
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              현재 스트릭
            </p>
          </div>
          <div className="pixel-card p-4 text-center">
            <p
              className="text-3xl font-bold"
              style={{ color: "var(--primary)" }}
            >
              {userStats?.longest_streak || 0}
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              최장 스트릭
            </p>
          </div>
          <div className="pixel-card p-4 text-center">
            <p
              className="text-3xl font-bold"
              style={{ color: "var(--accent)" }}
            >
              {userAchievements.length}/{achievements.length}
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--muted-foreground)" }}
            >
              업적 달성
            </p>
          </div>
        </div>

        {/* Weekly Summary */}
        <div className="pixel-card p-4 mb-4">
          <p
            className="text-sm font-bold mb-3"
            style={{ color: "var(--primary)" }}
          >
            ▸ 지난 7일 요약
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p
                className="text-2xl font-bold"
                style={{ color: "var(--success)" }}
              >
                {totalCompletedLast7Days}
              </p>
              <p
                className="text-xs"
                style={{ color: "var(--muted-foreground)" }}
              >
                완료한 퀘스트
              </p>
            </div>
            <div>
              <p
                className="text-2xl font-bold"
                style={{ color: "var(--primary)" }}
              >
                +{totalExpLast7Days}
              </p>
              <p
                className="text-xs"
                style={{ color: "var(--muted-foreground)" }}
              >
                획득 EXP
              </p>
            </div>
          </div>
          {bestDay && (
            <p
              className="text-xs mt-3 pt-3 border-t-2"
              style={{
                borderColor: "var(--border)",
                color: "var(--muted-foreground)",
              }}
            >
              최고 기록: {new Date(bestDay.date).toLocaleDateString()}에 {bestDay.completed_count}개 완료!
            </p>
          )}
        </div>

        {/* Activity Heatmap */}
        <div className="pixel-card p-4 mb-4">
          <p
            className="text-sm font-bold mb-3"
            style={{ color: "var(--primary)" }}
          >
            ▸ 활동 히트맵 (최근 30일)
          </p>
          <div className="grid grid-cols-10 gap-1">
            {heatmapData.map((day, i) => (
              <div
                key={i}
                className="aspect-square border-2"
                style={{
                  background: getHeatmapColor(day.count),
                  borderColor: "var(--border)",
                }}
                title={`${day.date}: ${day.count}개 완료`}
              />
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 mt-2">
            <span
              className="text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              적음
            </span>
            <div className="flex gap-1">
              {[0, 2, 5, 10, 15].map((n) => (
                <div
                  key={n}
                  className="w-3 h-3 border"
                  style={{
                    background: getHeatmapColor(n),
                    borderColor: "var(--border)",
                  }}
                />
              ))}
            </div>
            <span
              className="text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              많음
            </span>
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="pixel-card p-4">
          <p
            className="text-sm font-bold mb-3"
            style={{ color: "var(--primary)" }}
          >
            ▸ 최근 달성 업적
          </p>
          {userAchievements.length === 0 ? (
            <p
              className="text-center py-4"
              style={{ color: "var(--muted-foreground)" }}
            >
              아직 달성한 업적이 없습니다
            </p>
          ) : (
            <ul className="space-y-2">
              {userAchievements
                .sort((a, b) => new Date(b.unlocked_at).getTime() - new Date(a.unlocked_at).getTime())
                .slice(0, 5)
                .map((ua) => {
                  const achievement = achievements.find((a) => a.id === ua.achievement_id);
                  if (!achievement) return null;
                  return (
                    <li
                      key={ua.id}
                      className="flex items-center gap-3 p-2 border-2"
                      style={{
                        borderColor: "var(--success)",
                        background: "rgba(74,222,128,0.1)",
                      }}
                    >
                      <span className="text-xl">{achievement.icon}</span>
                      <div className="flex-1">
                        <p
                          className="font-bold text-sm"
                          style={{ color: "var(--foreground)" }}
                        >
                          {achievement.name}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: "var(--muted-foreground)" }}
                        >
                          {new Date(ua.unlocked_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className="text-xs"
                        style={{ color: "var(--success)" }}
                      >
                        +{achievement.exp_reward} EXP
                      </span>
                    </li>
                  );
                })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div
          className="text-center mt-6 text-xs"
          style={{ color: "var(--border)" }}
        >
          ████████████████████████████████████
        </div>
      </div>
    </div>
  );
}
