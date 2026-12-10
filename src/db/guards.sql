-- Database rules drizzle-kit can't express. Idempotent: run after every `drizzle-kit push` (pnpm db:push does this).

-- 1. audit_log is append-only. UPDATE, DELETE and TRUNCATE are refused, except inside a transaction that
--    turned on the erasure flag (SET LOCAL lekha.audit_erasure = 'on'). Only eraseWithAudit() in src/db/index.ts
--    does that, for a person's legal erasure of their own data and the labelled demo reset.
create or replace function audit_log_append_only() returns trigger language plpgsql as $$
begin
  if current_setting('lekha.audit_erasure', true) = 'on' and tg_op <> 'TRUNCATE' then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  raise exception 'audit_log is append-only: % is not allowed', tg_op using errcode = 'insufficient_privilege';
end $$;

drop trigger if exists audit_log_append_only on audit_log;
create trigger audit_log_append_only before update or delete on audit_log
  for each row execute function audit_log_append_only();

drop trigger if exists audit_log_no_truncate on audit_log;
create trigger audit_log_no_truncate before truncate on audit_log
  for each statement execute function audit_log_append_only();

-- 2. Backfill new bill columns from data that already exists (safe to re-run).
update bills set doc_type = upper(kind) where doc_type is null and kind in ('purchase', 'sale');
update bills b set ims_status = case d.decision when 'accept' then 'ACCEPTED' when 'reject' then 'REJECTED' else 'PENDING' end
  from bill_decisions d where d.bill_id = b.id and b.ims_status is null and d.decision is not null;
update bills set ims_status = 'PENDING_ACTION' where ims_status is null and kind = 'purchase' and status = 'confirmed';

-- 3. Compliance beyond GST (additive only; drizzle-kit push makes the same tables, this lets an existing database
--    be upgraded without push). Safe to re-run.
alter table businesses add column if not exists compliance_profile jsonb;
alter table businesses add column if not exists reminders_paused boolean not null default false;
alter table businesses add column if not exists inbox_code text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'businesses_inbox_code_unique') then
    alter table businesses add constraint businesses_inbox_code_unique unique (inbox_code);
  end if;
end $$;

create table if not exists business_emails (
  email text primary key,
  business_id uuid not null references businesses(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists business_emails_biz on business_emails (business_id);

create table if not exists compliance_tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  code text not null,
  period_key text not null,
  due_date date not null,
  title text,
  status text not null default 'open',
  done_at timestamptz,
  done_by uuid references users(id) on delete set null,
  done_via text,
  email_id uuid,
  alert_stage text,
  created_at timestamptz not null default now()
);
create unique index if not exists tasks_once on compliance_tasks (business_id, code, period_key);
create index if not exists tasks_due on compliance_tasks (business_id, status, due_date);

create table if not exists licences (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  kind text not null,
  number text,
  valid_until date,
  source text not null default 'person',
  email_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists licences_biz on licences (business_id);

create table if not exists inbound_emails (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses(id) on delete cascade,
  message_id text not null,
  from_addr text,
  from_name text,
  subject text,
  received_at timestamptz not null default now(),
  routed_by text,
  status text not null default 'new',
  relevant boolean,
  summary jsonb,
  due_date date,
  amount_paise bigint,
  ref_no text,
  body_text text,
  attachments jsonb not null default '[]'::jsonb,
  task_id uuid,
  attempts integer not null default 0,
  error text,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint inbound_emails_message_id_unique unique (message_id)
);
create index if not exists mail_biz on inbound_emails (business_id, received_at);
create index if not exists mail_status on inbound_emails (status);
