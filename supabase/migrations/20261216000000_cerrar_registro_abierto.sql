-- Cerrar el registro abierto de Global 360.
-- 1) Toda cuenta nueva queda PENDIENTE (sin acceso), venga de donde venga: app, web, formulario de GHL
--    o una llamada directa a la API. Se activa solo cuando se aprueba el pago (vip-approve, con la
--    clave de servicio) o cuando un administrador la aprueba desde el panel.
-- 2) Nadie puede cambiarse a sí mismo el rol ni la aprobación: esos campos solo los cambian un
--    administrador, la clave de servicio o el editor SQL. Antes, un usuario podía ponerse 'admin'.
-- Las cuentas que ya existen no cambian.

create or replace function public.inventory_auto_approve()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json->>'role', '');
  privileged boolean;
begin
  privileged := jwt_role = 'service_role'
    or (jwt_role = '' and session_user in ('postgres', 'supabase_admin'))
    or exists (select 1 from public.profiles a where a.id = auth.uid() and a.role = 'admin' and a.is_approved);

  if tg_op = 'INSERT' then
    if not privileged or new.role is null then
      new.role := 'pendiente';
      new.is_approved := false;
      new.approved_at := null;
      new.approved_by := null;
    end if;
  elsif tg_op = 'UPDATE' then
    if not privileged then
      new.role := old.role;
      new.is_approved := old.is_approved;
      new.approved_at := old.approved_at;
      new.approved_by := old.approved_by;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists inventory_auto_approve on public.profiles;
create trigger inventory_auto_approve
  before insert or update on public.profiles
  for each row execute function public.inventory_auto_approve();
