-- Produk dibagi lima bagian: Semua Kelas, Per Jenjang (baris kelas), Per Kelas, Simulasi TKA, Latihan Soal Harian.
-- Paket baru 'tka' dan 'harian' (tanpa kelas, 12 bulan). Pemilik paket lama tetap mendapat TKA dan Latihan Harian
-- sampai paket lama mereka berakhir (hak yang sudah dibeli tidak dikurangi).

do $$
declare c record;
begin
  for c in select conname from pg_constraint where conrelid = 'bsk.entitlements'::regclass and contype = 'c' loop
    execute format('alter table bsk.entitlements drop constraint %I', c.conname);
  end loop;
end $$;
alter table bsk.entitlements add constraint entitlements_package_check check (package in ('kelas', 'semua', 'tka', 'harian'));
alter table bsk.entitlements add constraint entitlements_class_check check ((package = 'kelas') = (class_id is not null));
alter table bsk.entitlements add constraint entitlements_class_range check (class_id is null or class_id between 1 and 12);

create or replace function bsk.grant_package(p_account uuid, p_package text, p_class integer)
returns void language plpgsql set search_path = '' as $$
declare v_from timestamptz;
begin
  if p_package not in ('kelas', 'semua', 'tka', 'harian') then raise exception 'bad_package'; end if;
  if p_package = 'kelas' and (p_class is null or p_class not between 1 and 12) then raise exception 'bad_class'; end if;
  select max(expires_at) into v_from from bsk.entitlements
    where account_id = p_account and package = p_package and class_id is not distinct from (case when p_package = 'kelas' then p_class end) and expires_at > now();
  v_from := greatest(coalesce(v_from, now()), now());
  insert into bsk.entitlements (account_id, package, class_id, starts_at, expires_at)
  values (p_account, p_package, case when p_package = 'kelas' then p_class end, v_from, v_from + interval '12 months');
end $$;

create or replace function public.bsk_session(p_token text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare a bsk.accounts;
begin
  a := bsk.session_account(p_token);
  if a.id is null then return null; end if;
  return jsonb_build_object(
    'username', a.username, 'displayName', a.display_name, 'role', a.role,
    'all', a.role = 'admin' or exists (select 1 from bsk.entitlements e where e.account_id = a.id and e.package = 'semua' and e.starts_at <= now() and e.expires_at > now()),
    'classes', coalesce((select jsonb_agg(distinct e.class_id) from bsk.entitlements e where e.account_id = a.id and e.package = 'kelas' and e.starts_at <= now() and e.expires_at > now()), '[]'::jsonb),
    'products', coalesce((select jsonb_agg(distinct e.package) from bsk.entitlements e where e.account_id = a.id and e.package in ('tka', 'harian') and e.starts_at <= now() and e.expires_at > now()), '[]'::jsonb),
    'expiresAt', (select max(e.expires_at) from bsk.entitlements e where e.account_id = a.id and e.expires_at > now()));
end $$;

-- Pemilik paket lama: TKA (paket 'semua' atau Kelas 7 aktif) dan Latihan Harian (paket apa pun yang aktif) sampai akhir paket tersebut.
insert into bsk.entitlements (account_id, package, class_id, starts_at, expires_at)
select e.account_id, 'tka', null, now(), max(e.expires_at)
from bsk.entitlements e
where e.expires_at > now() and (e.package = 'semua' or (e.package = 'kelas' and e.class_id = 7))
  and not exists (select 1 from bsk.entitlements t where t.account_id = e.account_id and t.package = 'tka')
group by e.account_id;

insert into bsk.entitlements (account_id, package, class_id, starts_at, expires_at)
select e.account_id, 'harian', null, now(), max(e.expires_at)
from bsk.entitlements e
where e.expires_at > now() and e.package in ('kelas', 'semua')
  and not exists (select 1 from bsk.entitlements t where t.account_id = e.account_id and t.package = 'harian')
group by e.account_id;
