// User 타입 (Supabase auth.users와 연동)
export interface User {
  id: string;
  email: string;
  created_at?: string;
}

// 우선순위 타입
export type Priority = 'low' | 'medium' | 'high';

// Todo 타입 (확장)
export interface Todo {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  due_date?: string;
  category_id?: string;
  order: number;
  exp_reward: number;
  created_at: string;
  updated_at?: string;
}

// 카테고리 타입
export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string;
  created_at: string;
}

// 사용자 통계 타입
export interface UserStats {
  id: string;
  user_id: string;
  level: number;
  exp: number;
  total_completed: number;
  current_streak: number;
  longest_streak: number;
  last_completed_date?: string;
  created_at: string;
  updated_at?: string;
}

// 업적 정의 타입
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement_type: 'total_completed' | 'streak' | 'level' | 'category_complete';
  requirement_value: number;
  exp_reward: number;
  created_at: string;
}

// 사용자 달성 업적 타입
export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

// 일일 통계 타입
export interface DailyStats {
  id: string;
  user_id: string;
  date: string;
  completed_count: number;
  created_count: number;
  exp_earned: number;
}

// 필터 옵션 타입
export type SortOption = 'created_at' | 'due_date' | 'priority' | 'order';
export type SortDirection = 'asc' | 'desc';
export type FilterStatus = 'all' | 'active' | 'completed';

export interface TodoFilters {
  status: FilterStatus;
  priority?: Priority;
  category_id?: string;
  search?: string;
  sortBy: SortOption;
  sortDirection: SortDirection;
}

// Auth 관련 타입
export interface AuthState {
  user: User | null;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials extends LoginCredentials {
  confirmPassword?: string;
}

// 레벨 계산 유틸
export function calculateLevel(exp: number): number {
  return 1 + Math.floor(Math.sqrt(exp / 100));
}

export function getExpForLevel(level: number): number {
  return Math.pow(level - 1, 2) * 100;
}

export function getExpProgress(exp: number): { current: number; required: number; percentage: number } {
  const currentLevel = calculateLevel(exp);
  const currentLevelExp = getExpForLevel(currentLevel);
  const nextLevelExp = getExpForLevel(currentLevel + 1);
  const expInCurrentLevel = exp - currentLevelExp;
  const expRequired = nextLevelExp - currentLevelExp;

  return {
    current: expInCurrentLevel,
    required: expRequired,
    percentage: Math.round((expInCurrentLevel / expRequired) * 100)
  };
}

// 우선순위 정보
export const priorityInfo: Record<Priority, { label: string; color: string; icon: string; exp: number }> = {
  low: { label: '낮음', color: '#4ade80', icon: '▽', exp: 5 },
  medium: { label: '보통', color: '#fbbf24', icon: '◇', exp: 10 },
  high: { label: '높음', color: '#ef4444', icon: '△', exp: 20 },
};
