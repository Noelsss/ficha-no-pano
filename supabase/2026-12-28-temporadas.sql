-- ============================================================
-- Separa os dados por temporada e congela a 30ª (2026).
--
-- Rodar no SQL Editor do Supabase ANTES de publicar o app novo.
-- Roda numa transação: ou entra tudo, ou nada. Pode rodar de novo.
-- ============================================================
begin;

-- 1) Temporadas. Sem policy de escrita: só se altera pelo SQL Editor.
create table if not exists temporadas (
  num       integer primary key,
  ano       integer not null,
  encerrada boolean not null default false
);
insert into temporadas (num, ano, encerrada) values
  (30, 2026, true),
  (31, 2027, false)
on conflict (num) do nothing;

alter table temporadas enable row level security;
drop policy if exists "autorizado le temporadas" on temporadas;
create policy "autorizado le temporadas" on temporadas
  for select to authenticated using (public.is_autorizado());

-- 2) Tudo o que já existe é da 30ª. O default fica em 30 de propósito: uma
--    aba aberta com o app antigo não informa temporada, e assim ela esbarra
--    no congelamento em vez de gravar na 31ª.
alter table etapas     add column if not exists temporada integer not null default 30 references temporadas (num);
alter table pagamentos add column if not exists temporada integer not null default 30 references temporadas (num);

alter table etapas     drop constraint if exists etapas_pkey;
alter table etapas     add  constraint etapas_pkey primary key (temporada, num);
alter table pagamentos drop constraint if exists pagamentos_pkey;
alter table pagamentos add  constraint pagamentos_pkey primary key (temporada, etapa_num, player);

-- 3) Congelamento. Trigger, e não policy, porque vale também para o admin e
--    porque devolve erro: um DELETE barrado por RLS apenas não faz nada.
create or replace function public.barra_temporada_encerrada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op <> 'INSERT' and exists (
    select 1 from temporadas where num = old.temporada and encerrada
  ) then
    raise exception 'A %ª temporada está encerrada: somente consulta.', old.temporada;
  end if;
  if tg_op <> 'DELETE' and exists (
    select 1 from temporadas where num = new.temporada and encerrada
  ) then
    raise exception 'A %ª temporada está encerrada: somente consulta.', new.temporada;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists temporada_encerrada on etapas;
create trigger temporada_encerrada before insert or update or delete on etapas
  for each row execute function public.barra_temporada_encerrada();
drop trigger if exists temporada_encerrada on pagamentos;
create trigger temporada_encerrada before insert or update or delete on pagamentos
  for each row execute function public.barra_temporada_encerrada();

-- Faz a API enxergar a coluna nova na hora.
notify pgrst, 'reload schema';

commit;

-- 4) Conferência: a 30ª com 10 etapas e encerrada = true, a 31ª com 0.
select t.num, t.ano, t.encerrada,
  (select count(*) from etapas     e where e.temporada = t.num) as etapas,
  (select count(*) from pagamentos p where p.temporada = t.num) as pagamentos
from temporadas t order by t.num;
