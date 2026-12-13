-- School fees: fee items per class/term and student payments.
-- Run after the school, staff and class-teacher schemas. Safe to re-run.

create table if not exists public.fee_items (
  id uuid primary key default gen_random_uuid(),
  class_slug text not null,
  session text not null,
  term text not null,
  title text not null,
  description text,
  amount numeric(12, 2) not null check (amount >= 0),
  due_date date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (class_slug, session, term, title)
);

create table if not exists public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  fee_id uuid references public.fee_items (id) on delete set null,
  amount numeric(12, 2) not null check (amount >= 0),
  reference text not null unique,
  method text not null default 'Paystack',
  status text not null default 'success' check (status in ('success', 'pending', 'failed')),
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.fee_items enable row level security;
alter table public.fee_payments enable row level security;

drop policy if exists "fee items readable" on public.fee_items;
create policy "fee items readable" on public.fee_items
  for select to authenticated
  using (true);

drop policy if exists "fee items managed" on public.fee_items;
create policy "fee items managed" on public.fee_items
  for all to authenticated
  using (public.can_edit())
  with check (public.can_edit());

drop policy if exists "fee payments read own" on public.fee_payments;
create policy "fee payments read own" on public.fee_payments
  for select to authenticated
  using (
    public.can_edit()
    or exists (
      select 1 from public.students s
      where s.id = fee_payments.student_id and s.user_id = auth.uid()
    )
  );

-- Payments are recorded only by the serverless /api/verify-payment endpoint
-- after Paystack verification. No client-side RPC can mark a fee as paid.


grant select, insert, update, delete on public.fee_items to authenticated;
grant select on public.fee_payments to authenticated;

create index if not exists fee_items_class_idx on public.fee_items (class_slug, session, term);
create index if not exists fee_payments_student_idx on public.fee_payments (student_id, paid_at desc);
