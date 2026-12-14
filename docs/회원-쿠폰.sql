-- 회원 쿠폰 표 만들기 (Supabase > SQL Editor 에 통째로 붙여 넣고 Run)

create table public.coupons (
  id bigint generated always as identity primary key,
  title text not null,          -- 쿠폰 이름
  description text,             -- 설명
  code text,                    -- 쿠폰 코드 (없어도 됨)
  valid_until date,             -- 사용 기한 (비워 두면 기한 없음)
  active boolean not null default true,   -- false 로 바꾸면 숨김
  created_at timestamptz not null default now()
);

-- 로그인한 사람만, 켜져 있고 기한이 안 지난 쿠폰만 볼 수 있게 잠금
alter table public.coupons enable row level security;

create policy "members can read active coupons"
  on public.coupons for select to authenticated
  using (active and (valid_until is null or valid_until >= current_date));

-- 쿠폰 추가 예시: 아래 줄 앞의 -- 를 지우고 내용을 바꿔서 실행
-- insert into public.coupons (title, description, code, valid_until)
-- values ('쿠폰 이름', '쿠폰 설명', '쿠폰코드', '2027-03-31');
