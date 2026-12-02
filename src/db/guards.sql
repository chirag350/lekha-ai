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
