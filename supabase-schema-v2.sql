-- ═══════════════════════════════════════════════════════════
-- Todo Quest v2 - 확장 스키마
-- Supabase SQL Editor에서 실행하세요
-- ═══════════════════════════════════════════════════════════

-- 1. 카테고리 테이블 생성
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  color text default '#e94560',
  icon text default '📁',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 카테고리 RLS
alter table public.categories enable row level security;

create policy "Users can manage their own categories"
  on public.categories for all
  using (auth.uid() = user_id);

-- 2. todos 테이블에 새 컬럼 추가
alter table public.todos
  add column if not exists priority text default 'medium' check (priority in ('low', 'medium', 'high')),
  add column if not exists due_date timestamp with time zone,
  add column if not exists category_id uuid references public.categories(id) on delete set null,
  add column if not exists description text,
  add column if not exists "order" integer default 0,
  add column if not exists exp_reward integer default 10;

-- 3. 사용자 통계/레벨 테이블
create table if not exists public.user_stats (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade unique not null,
  level integer default 1,
  exp integer default 0,
  total_completed integer default 0,
  current_streak integer default 0,
  longest_streak integer default 0,
  last_completed_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- user_stats RLS
alter table public.user_stats enable row level security;

create policy "Users can manage their own stats"
  on public.user_stats for all
  using (auth.uid() = user_id);

-- 4. 업적 정의 테이블 (정적 데이터)
create table if not exists public.achievements (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null,
  requirement_type text not null, -- 'total_completed', 'streak', 'level', 'category_complete'
  requirement_value integer not null,
  exp_reward integer default 50,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- achievements는 모든 사용자가 조회 가능
alter table public.achievements enable row level security;

create policy "Anyone can view achievements"
  on public.achievements for select
  using (true);

-- 5. 사용자 업적 달성 테이블
create table if not exists public.user_achievements (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  achievement_id text references public.achievements(id) on delete cascade not null,
  unlocked_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, achievement_id)
);

-- user_achievements RLS
alter table public.user_achievements enable row level security;

create policy "Users can manage their own achievements"
  on public.user_achievements for all
  using (auth.uid() = user_id);

-- 6. 일일 완료 기록 테이블 (통계용)
create table if not exists public.daily_stats (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  completed_count integer default 0,
  created_count integer default 0,
  exp_earned integer default 0,
  unique(user_id, date)
);

-- daily_stats RLS
alter table public.daily_stats enable row level security;

create policy "Users can manage their own daily stats"
  on public.daily_stats for all
  using (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- 기본 업적 데이터 삽입
-- ═══════════════════════════════════════════════════════════

insert into public.achievements (id, name, description, icon, requirement_type, requirement_value, exp_reward) values
  ('first_quest', '첫 번째 퀘스트', '첫 번째 할 일을 완료했습니다!', '🎯', 'total_completed', 1, 20),
  ('quest_10', '초보 모험가', '10개의 퀘스트를 완료했습니다', '⚔️', 'total_completed', 10, 50),
  ('quest_50', '숙련된 모험가', '50개의 퀘스트를 완료했습니다', '🗡️', 'total_completed', 50, 100),
  ('quest_100', '베테랑 영웅', '100개의 퀘스트를 완료했습니다', '🏆', 'total_completed', 100, 200),
  ('quest_500', '전설의 영웅', '500개의 퀘스트를 완료했습니다', '👑', 'total_completed', 500, 500),
  ('streak_3', '꾸준함의 시작', '3일 연속 퀘스트 완료', '🔥', 'streak', 3, 30),
  ('streak_7', '일주일 전사', '7일 연속 퀘스트 완료', '💪', 'streak', 7, 70),
  ('streak_30', '한 달의 기적', '30일 연속 퀘스트 완료', '⭐', 'streak', 30, 300),
  ('level_5', '레벨 5 달성', '레벨 5에 도달했습니다', '📈', 'level', 5, 50),
  ('level_10', '레벨 10 달성', '레벨 10에 도달했습니다', '🚀', 'level', 10, 100),
  ('level_25', '레벨 25 달성', '레벨 25에 도달했습니다', '💎', 'level', 25, 250),
  ('level_50', '레벨 50 달성', '레벨 50에 도달했습니다', '🌟', 'level', 50, 500)
on conflict (id) do nothing;

-- ═══════════════════════════════════════════════════════════
-- 함수: 새 사용자 가입 시 user_stats 자동 생성
-- ═══════════════════════════════════════════════════════════

create or replace function public.handle_new_user_stats()
returns trigger as $$
begin
  insert into public.user_stats (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- 기존 트리거 삭제 후 재생성
drop trigger if exists on_auth_user_created_stats on auth.users;
create trigger on_auth_user_created_stats
  after insert on auth.users
  for each row execute function public.handle_new_user_stats();

-- ═══════════════════════════════════════════════════════════
-- 함수: 레벨 계산 (EXP 기반)
-- ═══════════════════════════════════════════════════════════

create or replace function public.calculate_level(exp_amount integer)
returns integer as $$
begin
  -- 레벨 = 1 + floor(sqrt(exp / 100))
  -- 레벨 2: 100 EXP, 레벨 3: 400 EXP, 레벨 4: 900 EXP...
  return 1 + floor(sqrt(exp_amount::float / 100))::integer;
end;
$$ language plpgsql;

-- ═══════════════════════════════════════════════════════════
-- 함수: Todo 완료 시 통계 업데이트
-- ═══════════════════════════════════════════════════════════

create or replace function public.update_stats_on_complete()
returns trigger as $$
declare
  v_exp_reward integer;
  v_new_exp integer;
  v_new_level integer;
  v_today date := current_date;
  v_last_date date;
  v_new_streak integer;
begin
  -- 완료 상태로 변경된 경우만 처리
  if new.completed = true and (old.completed = false or old.completed is null) then
    -- EXP 보상 (우선순위에 따라 다름)
    v_exp_reward := case new.priority
      when 'high' then 20
      when 'medium' then 10
      when 'low' then 5
      else 10
    end;

    -- user_stats 업데이트
    update public.user_stats
    set
      total_completed = total_completed + 1,
      exp = exp + v_exp_reward,
      level = public.calculate_level(exp + v_exp_reward),
      current_streak = case
        when last_completed_date = v_today then current_streak
        when last_completed_date = v_today - 1 then current_streak + 1
        else 1
      end,
      longest_streak = greatest(
        longest_streak,
        case
          when last_completed_date = v_today then current_streak
          when last_completed_date = v_today - 1 then current_streak + 1
          else 1
        end
      ),
      last_completed_date = v_today,
      updated_at = now()
    where user_id = new.user_id;

    -- daily_stats 업데이트
    insert into public.daily_stats (user_id, date, completed_count, exp_earned)
    values (new.user_id, v_today, 1, v_exp_reward)
    on conflict (user_id, date) do update
    set completed_count = daily_stats.completed_count + 1,
        exp_earned = daily_stats.exp_earned + v_exp_reward;
  end if;

  return new;
end;
$$ language plpgsql security definer;

-- 기존 트리거 삭제 후 재생성
drop trigger if exists on_todo_completed on public.todos;
create trigger on_todo_completed
  after update on public.todos
  for each row execute function public.update_stats_on_complete();

-- ═══════════════════════════════════════════════════════════
-- 기존 사용자에 대한 user_stats 생성
-- ═══════════════════════════════════════════════════════════

insert into public.user_stats (user_id)
select id from auth.users
where id not in (select user_id from public.user_stats)
on conflict (user_id) do nothing;

-- 완료!
select 'Schema v2 설치 완료!' as result;
