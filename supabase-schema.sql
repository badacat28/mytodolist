-- Supabase에서 실행할 SQL 스키마
-- Supabase 대시보드의 SQL Editor에서 실행하세요

-- todos 테이블 생성
create table if not exists public.todos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  completed boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- RLS (Row Level Security) 활성화
alter table public.todos enable row level security;

-- 사용자가 자신의 할 일만 조회할 수 있도록 정책 생성
create policy "Users can view their own todos"
  on public.todos
  for select
  using (auth.uid() = user_id);

-- 사용자가 자신의 할 일만 생성할 수 있도록 정책 생성
create policy "Users can create their own todos"
  on public.todos
  for insert
  with check (auth.uid() = user_id);

-- 사용자가 자신의 할 일만 수정할 수 있도록 정책 생성
create policy "Users can update their own todos"
  on public.todos
  for update
  using (auth.uid() = user_id);

-- 사용자가 자신의 할 일만 삭제할 수 있도록 정책 생성
create policy "Users can delete their own todos"
  on public.todos
  for delete
  using (auth.uid() = user_id);

-- updated_at 자동 업데이트 함수
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- updated_at 트리거
create trigger on_todos_updated
  before update on public.todos
  for each row
  execute function public.handle_updated_at();
