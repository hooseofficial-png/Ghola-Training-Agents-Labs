-- ข้อมูลเริ่มต้นที่ผู้ใช้กรอกตอนเปิดบัญชี (หน้า /start) · รันซ้ำได้
create table if not exists qs_setup (
  account_id uuid primary key references qs_accounts on delete cascade,
  first_name text not null check (length(trim(first_name)) between 1 and 60),
  last_name text not null default '' check (length(last_name) <= 60),
  age text not null default '' check (length(age) <= 40),            -- ช่วงอายุ ว่าง = ไม่ตอบ
  gender text not null default '' check (length(gender) <= 40),      -- ว่าง = ไม่ตอบ
  username text not null check (username ~ '^[a-z0-9_]{3,20}$'),
  face text not null check (length(face) <= 20),
  space text not null check (length(trim(space)) between 1 and 80),  -- ชื่อพื้นที่ทำงาน
  size text not null check (length(size) <= 40),
  role text not null check (length(role) <= 40),
  goals text[] not null default '{}' check (cardinality(goals) <= 3),
  heard text not null default '' check (length(heard) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists qs_setup_username on qs_setup (username);
alter table qs_setup enable row level security;
grant select, insert, update, delete on qs_setup to ghola_app;
drop policy if exists app on qs_setup;
create policy app on qs_setup to ghola_app using (true) with check (true);
insert into qs_migrations (version) values ('003_setup') on conflict do nothing;
