begin;

grant select (id, first_name, last_name, email, active, password)
  on table public.accounts to service_role;

create table public.account_sessions (
  token_digest text primary key check (token_digest ~ '^[0-9a-f]{64}$'),
  account_id text not null references public.accounts(id) on delete cascade,
  expires_at timestamptz not null
);

create index account_sessions_account_id_idx on public.account_sessions (account_id);
create index account_sessions_expires_at_idx on public.account_sessions (expires_at);

alter table public.account_sessions enable row level security;
revoke all on table public.account_sessions from public, anon, authenticated, service_role;
grant select, insert on table public.account_sessions to service_role;

create table public.sign_in_attempts (
  digest text primary key check (digest ~ '^[0-9a-f]{64}$'),
  attempts integer not null check (attempts between 1 and 40),
  reset_at timestamptz not null
);

create index sign_in_attempts_reset_at_idx on public.sign_in_attempts (reset_at);

alter table public.sign_in_attempts enable row level security;
revoke all on table public.sign_in_attempts from public, anon, authenticated, service_role;
grant select, insert, update on table public.sign_in_attempts to service_role;

create function public.consume_sign_in_attempt(p_digest text, p_kind text)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  with consumed as (
    insert into public.sign_in_attempts as current_window (digest, attempts, reset_at)
    select p_digest, 1, pg_catalog.now() + interval '15 minutes'
    where p_kind in ('account', 'ip')
    on conflict (digest) do update
      set attempts = case
            when current_window.reset_at <= pg_catalog.now() then 1
            else current_window.attempts + 1
          end,
          reset_at = case
            when current_window.reset_at <= pg_catalog.now() then excluded.reset_at
            else current_window.reset_at
          end
      where current_window.reset_at <= pg_catalog.now()
         or current_window.attempts < case when p_kind = 'ip' then 40 else 10 end
    returning 1
  )
  select exists (select 1 from consumed);
$$;

revoke all on function public.consume_sign_in_attempt(text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.consume_sign_in_attempt(text, text) to service_role;

commit;
