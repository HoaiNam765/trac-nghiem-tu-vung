-- Trắc nghiệm từ vựng: tạo bảng lưu "Bài đã lưu" cho mỗi tài khoản.
-- Cách dùng: Supabase > SQL Editor > New query > dán toàn bộ file này > Run.
-- Chạy lại nhiều lần cũng không sao.

create table if not exists public.word_lists (
  id          text primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null,
  words       jsonb not null,
  added       timestamptz not null default now(),
  used        timestamptz not null default now(),
  plays       integer not null default 0,
  last        jsonb,
  best        integer,
  updated_at  timestamptz not null default now()
);

create index if not exists word_lists_user_id_idx on public.word_lists (user_id);

-- Khoá theo từng người: mỗi tài khoản chỉ thấy và sửa được bài của chính mình.
alter table public.word_lists enable row level security;

drop policy if exists "Xem bai cua minh" on public.word_lists;
drop policy if exists "Them bai cua minh" on public.word_lists;
drop policy if exists "Sua bai cua minh" on public.word_lists;
drop policy if exists "Xoa bai cua minh" on public.word_lists;

create policy "Xem bai cua minh" on public.word_lists
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Them bai cua minh" on public.word_lists
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Sua bai cua minh" on public.word_lists
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Xoa bai cua minh" on public.word_lists
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Chỉ người đã đăng nhập mới được dùng bảng; khách (anon) không có quyền gì.
revoke all on public.word_lists from anon;
grant select, insert, update, delete on public.word_lists to authenticated;
