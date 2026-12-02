begin;

alter table public.products
  add column feedback_summary text,
  add column feedback_summary_count integer not null default 0
    check (feedback_summary_count >= 0);

grant select (feedback_summary, feedback_summary_count)
  on table public.products to service_role;
grant update (feedback_summary, feedback_summary_count)
  on table public.products to service_role;

commit;
