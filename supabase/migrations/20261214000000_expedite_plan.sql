-- Paquete Fix & Flip Expedited ($995) en el sitio web oficial global.buycash2day.com.
-- Igual que el VIP ($495): quien se registra con un paquete del sitio queda pendiente
-- hasta que Adelayne confirme el pago por Zelle.
--
-- Reversión: volver a ejecutar la versión de inventory_auto_approve de 20261118000000_vip_zelle.sql
-- (condición  raw_user_meta_data->>'plan' = 'vip_495').

create or replace function public.inventory_auto_approve()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.role is null or new.role = 'pendiente' then
      if exists (
        select 1 from auth.users u
        where u.id = new.id and u.raw_user_meta_data->>'plan' in ('vip_495', 'expedite_995')
      ) then
        -- Paquete del sitio web: pendiente hasta confirmar el pago por Zelle.
        new.role := 'pendiente';
        new.is_approved := false;
      else
        new.role := 'usuario';
        new.is_approved := true;
        new.approved_at := coalesce(new.approved_at, now());
      end if;
    end if;
  elsif tg_op = 'UPDATE' then
    -- La app hace un upsert con role 'pendiente' justo después del registro; si el perfil
    -- ya existía aprobado, no se degrada.
    if new.role = 'pendiente' and old.role is distinct from 'pendiente' then
      new.role := old.role;
      new.is_approved := old.is_approved;
      new.approved_at := old.approved_at;
    end if;
  end if;
  return new;
end;
$$;
