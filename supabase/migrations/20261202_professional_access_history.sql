-- Histórico de acessos dos profissionais
create table if not exists public.professional_access_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.professional_access(user_id) on delete cascade,
  accessed_at timestamptz not null default now()
);

create index if not exists professional_access_history_accessed_at_idx
  on public.professional_access_history (accessed_at desc);

alter table public.professional_access_history enable row level security;

drop policy if exists "Admins can read professional access history"
  on public.professional_access_history;

create policy "Admins can read professional access history"
  on public.professional_access_history
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.professional_access pa
      where pa.user_id = auth.uid()
        and pa.role = 'admin'
        and pa.status = 'approved'
    )
  );

create or replace function public.record_professional_last_access()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    return;
  end if;

  update public.professional_access
     set last_access_at = now()
   where user_id = v_user_id
     and status = 'approved';

  if found then
    insert into public.professional_access_history (user_id, accessed_at)
    values (v_user_id, now());
  end if;
end;
$$;

revoke all on function public.record_professional_last_access() from public;
grant execute on function public.record_professional_last_access() to authenticated;
