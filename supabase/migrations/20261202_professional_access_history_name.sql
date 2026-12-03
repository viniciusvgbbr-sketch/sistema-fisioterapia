-- Retorna o histórico com o nome real do profissional.
-- A função só permite leitura ao administrador aprovado.
create or replace function public.get_professional_access_history()
returns table (
  user_id uuid,
  display_name text,
  email text,
  accessed_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (
    select 1
    from public.professional_access admin_access
    where admin_access.user_id = auth.uid()
      and admin_access.role = 'admin'
      and admin_access.status = 'approved'
  ) then
    raise exception 'Acesso não autorizado';
  end if;

  return query
  select
    history.user_id,
    coalesce(
      nullif(profile.display_name, ''),
      nullif(access.display_name, ''),
      nullif(auth_user.raw_user_meta_data->>'full_name', ''),
      split_part(access.email, '@', 1)
    ) as display_name,
    access.email,
    history.accessed_at
  from public.professional_access_history history
  left join public.professional_access access
    on access.user_id = history.user_id
  left join public.professional_profiles profile
    on profile.user_id = history.user_id
  left join auth.users auth_user
    on auth_user.id = history.user_id
  order by history.accessed_at desc
  limit 100;
end;
$$;

revoke all on function public.get_professional_access_history() from public;
grant execute on function public.get_professional_access_history() to authenticated;
