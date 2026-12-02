begin;

grant select (created_by)
  on table public.products_feedbacks to service_role;

grant select (first_name, last_name)
  on table public.accounts to service_role;

commit;
