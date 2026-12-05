-- Simulasi TKA SMP: hasil disimpan sebagai evaluasi pada /simulasi-tka dan riwayatnya dapat dibaca untuk laporan progres.
alter table bsk.results drop constraint results_path_check;
alter table bsk.results add constraint results_path_check check (
  (path ~ '^/kelas/[a-z0-9-]+/materi/[a-z0-9-]+'
   or path ~ '^/mastering-(penjumlahan-pengurangan|perkalian-pembagian|jarimatika|pembagian-garis)/level-[1-3]$'
   or path = '/simulasi-tka')
  and length(path) <= 200
);

create or replace function public.bsk_save_result(
  p_token text, p_path text, p_title text, p_kind text, p_part text,
  p_correct int, p_total int, p_incorrect jsonb, p_review jsonb default null
)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare a bsk.accounts;
begin
  a := bsk.session_account(p_token);
  if a.id is null then return jsonb_build_object('error', 'session'); end if;
  if p_kind not in ('latihan', 'evaluasi', 'harian') or p_total is null or p_total < 1 or p_total > 100 or p_correct is null or p_correct < 0 or p_correct > p_total
     or not (p_path ~ '^/kelas/[a-z0-9-]+/materi/[a-z0-9-]+' or p_path ~ '^/mastering-(penjumlahan-pengurangan|perkalian-pembagian|jarimatika|pembagian-garis)/level-[1-3]$' or p_path = '/simulasi-tka')
     or length(p_path) > 200 then
    return jsonb_build_object('error', 'invalid');
  end if;
  if (select count(*) from bsk.results where account_id = a.id and created_at > now() - interval '1 day') >= 300 then
    return jsonb_build_object('error', 'limit');
  end if;
  if p_incorrect is not null and (jsonb_typeof(p_incorrect) is distinct from 'array' or octet_length(p_incorrect::text) > 380000 or jsonb_array_length(p_incorrect) <> p_total - p_correct) then
    return jsonb_build_object('error', 'invalid');
  end if;
  if p_review is not null and (jsonb_typeof(p_review) is distinct from 'array' or octet_length(p_review::text) > 500000 or jsonb_array_length(p_review) <> p_total) then
    return jsonb_build_object('error', 'invalid');
  end if;
  if p_review is not null and exists (
    select 1 from jsonb_array_elements(p_review) as item(entry)
    where jsonb_typeof(entry -> 'number') is distinct from 'number'
       or jsonb_typeof(entry -> 'prompt') is distinct from 'string'
       or jsonb_typeof(entry -> 'submitted') is distinct from 'string'
       or jsonb_typeof(entry -> 'expected') is distinct from 'string'
       or jsonb_typeof(entry -> 'explanation') is distinct from 'string'
       or jsonb_typeof(entry -> 'correct') is distinct from 'boolean'
       or (entry ? 'options' and jsonb_typeof(entry -> 'options') is distinct from 'array')
  ) then
    return jsonb_build_object('error', 'invalid');
  end if;
  insert into bsk.results (account_id, path, chapter_title, kind, part, correct, total, incorrect, review)
  values (a.id, left(p_path, 200), left(coalesce(p_title, ''), 160), p_kind, left(coalesce(p_part, ''), 120), p_correct, p_total, p_incorrect, p_review);
  return jsonb_build_object('ok', true);
end $$;

-- Riwayat percobaan Simulasi TKA milik akun sendiri (paling banyak 100 terbaru), dengan nomor soal yang salah.
create or replace function public.bsk_my_tka(p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a bsk.accounts;
begin
  a := bsk.session_account(p_token);
  if a.id is null then return null; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', r.id::text, 'part', r.part, 'correct', r.correct, 'total', r.total, 'score', r.score, 'at', r.created_at,
      'wrong', case
        when r.review is not null then (select coalesce(jsonb_agg((e ->> 'number')::int order by (e ->> 'number')::int), '[]'::jsonb) from jsonb_array_elements(r.review) e where (e ->> 'correct')::boolean = false)
        when r.incorrect is not null then (select coalesce(jsonb_agg((e ->> 'number')::int order by (e ->> 'number')::int), '[]'::jsonb) from jsonb_array_elements(r.incorrect) e)
        else null end
    ) order by r.created_at desc, r.id desc)
    from (select * from bsk.results where account_id = a.id and path = '/simulasi-tka' order by created_at desc, id desc limit 100) r
  ), '[]'::jsonb);
end $$;

revoke all on function public.bsk_save_result(text, text, text, text, text, int, int, jsonb, jsonb), public.bsk_my_tka(text) from public;
grant execute on function public.bsk_save_result(text, text, text, text, text, int, int, jsonb, jsonb), public.bsk_my_tka(text) to anon, authenticated;
notify pgrst, 'reload schema';
