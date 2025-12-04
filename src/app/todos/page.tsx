"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Todo,
  Priority,
  UserStats,
  Category,
  TodoFilters,
  Achievement,
  UserAchievement,
  calculateLevel,
  getExpProgress,
  priorityInfo,
} from "@/types";
import { User } from "@supabase/supabase-js";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import TodoAddForm from "@/components/TodoAddForm";
import TodoItem from "@/components/TodoItem";
import TodoEditModal from "@/components/TodoEditModal";
import TodoFiltersComponent from "@/components/TodoFilters";
import CategoryManager from "@/components/CategoryManager";
import AchievementModal from "@/components/AchievementModal";
import AchievementToast from "@/components/AchievementToast";
import ExportModal from "@/components/ExportModal";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useSoundEffects } from "@/hooks/useSoundEffects";

const defaultFilters: TodoFilters = {
  status: "all",
  sortBy: "created_at",
  sortDirection: "desc",
};

export default function TodosPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [filters, setFilters] = useState<TodoFilters>(defaultFilters);

  const { playSound } = useSoundEffects(soundEnabled);

  // 키보드 단축키
  useKeyboardShortcuts({
    onNewTodo: () => {
      const input = document.querySelector('input[placeholder*="퀘스트"]') as HTMLInputElement;
      input?.focus();
    },
    onSearch: () => {
      const input = document.querySelector('input[placeholder*="검색"]') as HTMLInputElement;
      input?.focus();
    },
    onNavigateStats: () => router.push("/stats"),
    onEscape: () => {
      setShowEditModal(false);
      setShowCategoryManager(false);
      setShowAchievementModal(false);
      setShowExportModal(false);
    },
  });

  const fetchTodos = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching todos:", error);
      return;
    }

    setTodos(data || []);
  }, [supabase]);

  const fetchCategories = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching categories:", error);
      return;
    }

    setCategories(data || []);
  }, [supabase]);

  const fetchUserStats = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("user_stats")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        const { data: newStats } = await supabase
          .from("user_stats")
          .insert({ user_id: userId })
          .select()
          .single();
        setUserStats(newStats);
      } else {
        console.error("Error fetching user stats:", error);
      }
      return;
    }

    setUserStats(data);
  }, [supabase]);

  const fetchAchievements = useCallback(async () => {
    const { data, error } = await supabase
      .from("achievements")
      .select("*")
      .order("requirement_value", { ascending: true });

    if (error) {
      console.error("Error fetching achievements:", error);
      return;
    }

    setAchievements(data || []);
  }, [supabase]);

  const fetchUserAchievements = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("user_achievements")
      .select("*")
      .eq("user_id", userId);

    if (error) {
      console.error("Error fetching user achievements:", error);
      return;
    }

    setUserAchievements(data || []);
  }, [supabase]);

  const checkAndUnlockAchievements = useCallback(async (userId: string, stats: UserStats) => {
    const unlockedIds = new Set(userAchievements.map((ua) => ua.achievement_id));

    for (const achievement of achievements) {
      if (unlockedIds.has(achievement.id)) continue;

      let shouldUnlock = false;
      switch (achievement.requirement_type) {
        case "total_completed":
          shouldUnlock = stats.total_completed >= achievement.requirement_value;
          break;
        case "streak":
          shouldUnlock = stats.current_streak >= achievement.requirement_value;
          break;
        case "level":
          shouldUnlock = stats.level >= achievement.requirement_value;
          break;
      }

      if (shouldUnlock) {
        const { error } = await supabase
          .from("user_achievements")
          .insert({
            user_id: userId,
            achievement_id: achievement.id,
          });

        if (!error) {
          setUserAchievements((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              user_id: userId,
              achievement_id: achievement.id,
              unlocked_at: new Date().toISOString(),
            },
          ]);
          setNewAchievement(achievement);
          playSound("achievement");
        }
      }
    }
  }, [supabase, achievements, userAchievements, playSound]);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUser(user);
      await Promise.all([
        fetchTodos(user.id),
        fetchCategories(user.id),
        fetchUserStats(user.id),
        fetchAchievements(),
        fetchUserAchievements(user.id),
      ]);
      setIsLoading(false);
    };

    checkUser();
  }, [supabase, router, fetchTodos, fetchCategories, fetchUserStats, fetchAchievements, fetchUserAchievements]);

  const handleAddTodo = async (todoData: {
    title: string;
    description?: string;
    priority: Priority;
    due_date?: string;
    category_id?: string;
  }) => {
    if (!user) return;

    const { data, error } = await supabase
      .from("todos")
      .insert({
        user_id: user.id,
        title: todoData.title,
        description: todoData.description,
        priority: todoData.priority,
        due_date: todoData.due_date,
        category_id: todoData.category_id,
        completed: false,
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding todo:", error);
      return;
    }

    setTodos([data, ...todos]);
    playSound("add");
  };

  const handleToggleTodo = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from("todos")
      .update({ completed: !completed })
      .eq("id", id);

    if (error) {
      console.error("Error updating todo:", error);
      return;
    }

    setTodos(todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !completed } : todo
    ));

    if (!completed) {
      playSound("complete");
    }

    if (user && !completed) {
      setTimeout(async () => {
        await fetchUserStats(user.id);
        const { data: updatedStats } = await supabase
          .from("user_stats")
          .select("*")
          .eq("user_id", user.id)
          .single();
        if (updatedStats) {
          checkAndUnlockAchievements(user.id, updatedStats);
        }
      }, 500);
    }
  };

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setShowEditModal(true);
  };

  const handleSaveTodo = async (todoData: Partial<Todo>) => {
    if (!todoData.id) return;

    const { error } = await supabase
      .from("todos")
      .update({
        title: todoData.title,
        description: todoData.description,
        priority: todoData.priority,
        due_date: todoData.due_date,
        category_id: todoData.category_id,
      })
      .eq("id", todoData.id);

    if (error) {
      console.error("Error updating todo:", error);
      return;
    }

    setTodos(todos.map((todo) =>
      todo.id === todoData.id ? { ...todo, ...todoData } : todo
    ));
  };

  const handleDeleteTodo = async (id: string) => {
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting todo:", error);
      return;
    }

    setTodos(todos.filter((todo) => todo.id !== id));
    playSound("delete");
  };

  const handleAddCategory = async (categoryData: { name: string; color: string; icon: string }) => {
    if (!user) return;

    const { data, error } = await supabase
      .from("categories")
      .insert({
        user_id: user.id,
        ...categoryData,
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding category:", error);
      return;
    }

    setCategories([...categories, data]);
  };

  const handleDeleteCategory = async (id: string) => {
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting category:", error);
      return;
    }

    setCategories(categories.filter((cat) => cat.id !== id));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  // 필터링 및 정렬된 todos
  const filteredTodos = useMemo(() => {
    let result = [...todos];

    // 상태 필터
    if (filters.status === "active") {
      result = result.filter((todo) => !todo.completed);
    } else if (filters.status === "completed") {
      result = result.filter((todo) => todo.completed);
    }

    // 우선순위 필터
    if (filters.priority) {
      result = result.filter((todo) => todo.priority === filters.priority);
    }

    // 카테고리 필터
    if (filters.category_id) {
      result = result.filter((todo) => todo.category_id === filters.category_id);
    }

    // 검색 필터
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (todo) =>
          todo.title.toLowerCase().includes(searchLower) ||
          todo.description?.toLowerCase().includes(searchLower)
      );
    }

    // 정렬
    result.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case "created_at":
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case "due_date":
          if (!a.due_date && !b.due_date) comparison = 0;
          else if (!a.due_date) comparison = 1;
          else if (!b.due_date) comparison = -1;
          else comparison = new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
          break;
        case "priority":
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        default:
          comparison = 0;
      }

      return filters.sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [todos, filters]);

  const getCategoryById = (id: string | undefined) => {
    if (!id) return undefined;
    return categories.find((cat) => cat.id === id);
  };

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
          <div className="mt-4" style={{ color: "var(--border)" }}>
            ████████░░░░
          </div>
        </div>
      </div>
    );
  }

  const completedCount = todos.filter((todo) => todo.completed).length;
  const totalCount = todos.length;
  const expProgress = userStats ? getExpProgress(userStats.exp) : { current: 0, required: 100, percentage: 0 };
  const currentLevel = userStats ? calculateLevel(userStats.exp) : 1;

  return (
    <div
      className="min-h-screen py-8 px-4"
      style={{ background: "var(--background)" }}
    >
      {/* 배경 도트 패턴 */}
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
                TODO QUEST
              </h1>
              <p
                className="text-sm mt-1"
                style={{ color: "var(--muted-foreground)" }}
              >
                ▸ {user?.email}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => router.push("/stats")}
                className="px-3 py-2 text-sm font-bold border-2 transition-all"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--card)",
                  color: "var(--foreground)",
                }}
                title="통계"
              >
                📊
              </button>
              <button
                onClick={() => setShowAchievementModal(true)}
                className="px-3 py-2 text-sm font-bold border-2 transition-all"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--card)",
                  color: "var(--foreground)",
                }}
                title="업적"
              >
                🏆 {userAchievements.length}
              </button>
              <button
                onClick={() => setShowExportModal(true)}
                className="px-3 py-2 text-sm font-bold border-2 transition-all"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--card)",
                  color: "var(--foreground)",
                }}
                title="내보내기"
              >
                💾
              </button>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="px-3 py-2 text-sm font-bold border-2 transition-all"
                style={{
                  borderColor: "var(--border)",
                  background: soundEnabled ? "var(--card)" : "var(--input-bg)",
                  color: soundEnabled ? "var(--foreground)" : "var(--muted-foreground)",
                }}
                title={soundEnabled ? "사운드 끄기" : "사운드 켜기"}
              >
                {soundEnabled ? "🔊" : "🔇"}
              </button>
              <ThemeSwitcher />
              <button
                onClick={handleLogout}
                className="pixel-btn px-4 py-2 text-sm font-bold"
              >
                LOGOUT
              </button>
            </div>
          </div>

          {/* Level & EXP Bar */}
          <div
            className="mt-4 pt-4 border-t-2"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-3">
                <span
                  className="text-lg font-bold px-2 py-1"
                  style={{
                    background: "var(--primary)",
                    color: "white",
                  }}
                >
                  LV.{currentLevel}
                </span>
                {userStats && (
                  <span
                    className="text-sm"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    총 {userStats.total_completed}개 완료
                    {userStats.current_streak > 0 && (
                      <span style={{ color: "#fbbf24" }}>
                        {" "}| 🔥 {userStats.current_streak}일 연속
                      </span>
                    )}
                  </span>
                )}
              </div>
              <span style={{ color: "var(--success)" }}>
                {completedCount}/{totalCount} CLEAR
              </span>
            </div>
            <div
              className="h-4 border-2"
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
            <div className="flex justify-between text-xs mt-1">
              <span style={{ color: "var(--primary)" }}>
                EXP {userStats?.exp || 0}
              </span>
              <span style={{ color: "var(--muted-foreground)" }}>
                다음 레벨까지 {expProgress.required - expProgress.current} EXP
              </span>
            </div>
          </div>
        </div>

        {/* Add Todo Form */}
        <TodoAddForm categories={categories} onAdd={handleAddTodo} />

        {/* Filters */}
        <TodoFiltersComponent
          filters={filters}
          categories={categories}
          onFilterChange={setFilters}
          onOpenCategoryManager={() => setShowCategoryManager(true)}
        />

        {/* Todo List */}
        <div className="pixel-card p-4">
          <div
            className="flex items-center justify-between border-b-2 pb-3 mb-4"
            style={{ borderColor: "var(--border)" }}
          >
            <h2
              className="text-lg font-bold"
              style={{ color: "var(--foreground)" }}
            >
              ═══ QUEST LOG ═══
            </h2>
            <span
              className="text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              {filteredTodos.length} / {totalCount} QUESTS
            </span>
          </div>

          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <p style={{ color: "var(--muted-foreground)" }} className="mb-2">
                {todos.length === 0 ? "퀘스트가 없습니다" : "조건에 맞는 퀘스트가 없습니다"}
              </p>
              <p
                className="text-sm"
                style={{ color: "var(--muted-foreground)", opacity: 0.6 }}
              >
                {todos.length === 0 ? "새로운 퀘스트를 추가해보세요!" : "필터를 조정해보세요"}
              </p>
              <div className="mt-4 text-2xl">📜</div>
            </div>
          ) : (
            <ul className="space-y-2">
              {filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  category={getCategoryById(todo.category_id)}
                  onToggle={handleToggleTodo}
                  onEdit={handleEditTodo}
                  onDelete={handleDeleteTodo}
                />
              ))}
            </ul>
          )}
        </div>

        {/* 하단 장식 */}
        <div
          className="text-center mt-6 text-xs"
          style={{ color: "var(--border)" }}
        >
          ████████████████████████████████████
        </div>
      </div>

      {/* Edit Modal */}
      <TodoEditModal
        todo={editingTodo}
        categories={categories}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingTodo(null);
        }}
        onSave={handleSaveTodo}
      />

      {/* Category Manager */}
      <CategoryManager
        categories={categories}
        onAdd={handleAddCategory}
        onDelete={handleDeleteCategory}
        isOpen={showCategoryManager}
        onClose={() => setShowCategoryManager(false)}
      />

      {/* Achievement Modal */}
      <AchievementModal
        achievements={achievements}
        userAchievements={userAchievements}
        isOpen={showAchievementModal}
        onClose={() => setShowAchievementModal(false)}
      />

      {/* Achievement Toast */}
      <AchievementToast
        achievement={newAchievement}
        onClose={() => setNewAchievement(null)}
      />

      {/* Export Modal */}
      <ExportModal
        todos={todos}
        categories={categories}
        userStats={userStats}
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
}
