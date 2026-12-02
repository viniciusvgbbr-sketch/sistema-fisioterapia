-- Último acesso dos profissionais
alter table public.professional_access
  add column if not exists last_access_at timestamptz;

create or replace function public.record_professional_last_access()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.professional_access
     set last_access_at = now()
   where user_id = auth.uid();
end;
$$;

revoke all on function public.record_professional_last_access() from public;
grant execute on function public.record_professional_last_access() to authenticated;
