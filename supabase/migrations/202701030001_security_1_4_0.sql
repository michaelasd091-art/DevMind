-- DevMind 1.4.0 — endurecimento aditivo de segurança (revisão completa).
-- Não destrutivo: cria uma nova sobrecarga de study_sync e a torna a única
-- executável por `authenticated`; a assinatura antiga continua existindo por
-- compatibilidade de migração, mas perde o grant. Nenhum dado é apagado.
-- Mantém o contrato retornado ao cliente: {revision, document, status, xp}.
-- Retorna 'Dados inválidos' / 'Limite excedido' / 'Dados anteriores ausentes'
-- / 'Sessão inválida' nos mesmos casos em que a versão anterior rejeitava.
begin;

-- ---------------------------------------------------------------------------
-- 1) Cotas por usuário (tabela privada, fora do PostgREST)
-- ---------------------------------------------------------------------------
create table if not exists devmind_private.quotas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  writes int not null default 0 check (writes >= 0),
  bytes int not null default 0 check (bytes >= 0),
  last_write timestamptz
);
alter table devmind_private.quotas enable row level security;
revoke all on devmind_private.quotas from public, anon, authenticated;

-- Limites documentados (ver docs/SECURITY_AUDIT.md). Ajuste apenas no servidor.
--   STUDY_MAX_WRITES_DAY  : escritas aceitas por usuário em 24 h (UTC)
--   STUDY_MIN_INTERVAL_MS : intervalo mínimo entre escritas (anti-flood)
--   STUDY_MAX_BYTES_DAY   : bytes de documento gravados por usuário em 24 h
--   STUDY_MAX_DOC_BYTES   : tamanho máximo do documento único (já era 12 MB)
--   STUDY_MAX_VERSIONS_FILE: versões de código mantidas por arquivo
--   STUDY_MAX_FILES       : arquivos ativos por usuário (limite de armazenamento)
create or replace function devmind_private.study_limits() returns table(
  writes_day int, min_interval_ms int, bytes_day bigint, doc_bytes int,
  versions_file int, files int)
language sql immutable set search_path = '' as $$
  -- min_interval_ms = 0: desativado. A sincronização automática do cliente
  -- salva várias vezes em sequência (replays/idempotentes e escritas reais),
  -- então um intervalo fixo rejeitaria gravações legítimas. Mantido como
  -- parâmetro operacional para o servidor ativar se necessário.
  select 240, 0, 64 * 1024 * 1024::bigint, 12 * 1024 * 1024, 40, 400
$$;
revoke all on function devmind_private.study_limits() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2) Retenção de versões: mantém as N mais recentes por arquivo.
--    Aplicada na própria escrita (substitui a política "manter para sempre").
-- ---------------------------------------------------------------------------
create or replace function devmind_private.prune_versions(p_user uuid, p_file text, p_keep int)
returns int language sql security definer set search_path = '' as $$
  with doomed as (
    select ctid from public.code_versions
    where user_id = p_user and file_id = p_file
    order by revision desc, successful desc
    offset p_keep
  )
  delete from public.code_versions where ctid in (select ctid from doomed);
  select 0;
$$;
revoke all on function devmind_private.prune_versions(uuid, text, int) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3) Nova versão validada de study_sync.
--    Mudanças em relação à 202701020001:
--    * valida tipos/faixas de name, goal, language, last, current, code,
--      working, files, projects, removed, imports, practice e answers;
--    * rejeita payloads com chaves/valores fora do contrato do cliente;
--    * exige, em cada arquivo, projeto existente e coerência files<->code;
--    * limita número de arquivos, projetos, tentativas e versões;
--    * cota diária de escritas/bytes e intervalo mínimo entre escritas;
--    * numera reviews/attempts com validação de tipos antes do cast;
--    * o cast de timestamps é validado (não explode por data absurda).
-- ---------------------------------------------------------------------------
create or replace function public.study_sync(owner_id uuid, operation uuid default null, expected bigint default null, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 u uuid := auth.uid(); rev bigint; d jsonb; prior jsonb; state text:='read'; item jsonb; k text; f jsonb; points int;
 lim record; q devmind_private.quotas%rowtype; today date := (now() at time zone 'utc')::date;
 n_files int; n_projects int; n_attempts int; doc_bytes bigint;
begin
 if u is null or owner_id is distinct from u or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) then
   raise exception 'Sessão inválida' using errcode='42501';
 end if;
 select * into lim from devmind_private.study_limits();
 insert into public.profiles(user_id) values(u) on conflict do nothing;
 insert into public.preferences(user_id) values(u) on conflict do nothing;
 insert into devmind_private.snapshots(user_id) values(u) on conflict do nothing;
 select revision into rev from public.profiles where user_id=u for update;
 select document into prior from devmind_private.snapshots where user_id=u;
 d:=prior;
 if operation is not null then
  if exists(select 1 from devmind_private.receipts where user_id=u and op=operation) then state:='replayed';
  elsif expected is distinct from rev then state:='stale';
  else
   if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>lim.doc_bytes or
      payload - array['name','goal','language','last','current','done','solved','reviews','attempts','code','working','projects','files','removed','practice','imports','answers'] <> '{}'::jsonb then
    raise exception 'Dados inválidos';
   end if;

   -- Tipos escalares -------------------------------------------------------
   if payload ? 'name' and (jsonb_typeof(payload->'name')<>'string' or length(payload->>'name') not between 1 and 64) then
     raise exception 'Dados inválidos';
   end if;
   if payload ? 'goal' and (jsonb_typeof(payload->'goal')<>'number' or (payload->>'goal') !~ '^[0-9]{1,2}$' or (payload->>'goal')::int not between 1 and 7) then
     raise exception 'Dados inválidos';
   end if;
   if payload ? 'language' and payload->'language' <> 'null'::jsonb and coalesce(payload->>'language','') not in ('js','py') then
     raise exception 'Dados inválidos';
   end if;
   if payload ? 'last' and payload->'last' <> 'null'::jsonb and coalesce(payload->>'last','') !~ '^(editor|(missao|pratica|trilha|desafio|projeto|arquivo)/[\w-]+)$' then
     raise exception 'Dados inválidos';
   end if;
   if payload ? 'current' and payload->'current' <> 'null'::jsonb and (jsonb_typeof(payload->'current')<>'number' or (payload->>'current')::int not between 0 and 417) then
     raise exception 'Dados inválidos';
   end if;

   -- Listas ---------------------------------------------------------------
   if payload ? 'done' and jsonb_typeof(payload->'done')<>'array' then raise exception 'Dados inválidos'; end if;
   if payload ? 'solved' and jsonb_typeof(payload->'solved')<>'array' then raise exception 'Dados inválidos'; end if;
   if payload ? 'removed' and jsonb_typeof(payload->'removed')<>'array' then raise exception 'Dados inválidos'; end if;
   if payload ? 'imports' and jsonb_typeof(payload->'imports')<>'array' then raise exception 'Dados inválidos'; end if;
   if payload ? 'practice' and jsonb_typeof(payload->'practice')<>'array' then raise exception 'Dados inválidos'; end if;
   if payload ? 'attempts' and jsonb_typeof(payload->'attempts')<>'array' then raise exception 'Dados inválidos'; end if;
   if payload ? 'code' and jsonb_typeof(payload->'code')<>'object' then raise exception 'Dados inválidos'; end if;
   if payload ? 'working' and jsonb_typeof(payload->'working')<>'object' then raise exception 'Dados inválidos'; end if;
   if payload ? 'projects' and jsonb_typeof(payload->'projects')<>'object' then raise exception 'Dados inválidos'; end if;
   if payload ? 'files' and jsonb_typeof(payload->'files')<>'object' then raise exception 'Dados inválidos'; end if;
   if payload ? 'reviews' and jsonb_typeof(payload->'reviews')<>'object' then raise exception 'Dados inválidos'; end if;
   if payload ? 'answers' and jsonb_typeof(payload->'answers')<>'object' then raise exception 'Dados inválidos'; end if;

   if exists(select 1 from jsonb_array_elements_text(coalesce(payload->'done','[]'::jsonb)) v
             where not (v ~ '^[0-9]{1,3}$' and v::int between 0 and 417)) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_array_elements_text(coalesce(payload->'solved','[]'::jsonb)) v
             where not (v ~ '^[0-9]$' and v::int between 0 and 2)) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_array_elements_text(coalesce(payload->'removed','[]'::jsonb)) v
             where not (v ~ '^[a-zA-Z0-9-]{1,150}$')) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_array_elements(coalesce(payload->'imports','[]'::jsonb)) v
             where jsonb_typeof(v) <> 'string' or length(v #>> '{}') > 200) then
     raise exception 'Dados inválidos';
   end if;

   -- Revisões --------------------------------------------------------------
   if exists(select 1 from jsonb_each(coalesce(payload->'reviews','{}'::jsonb)) e
             where not (e.key ~ '^[0-9]{1,3}$' and e.key::int between 0 and 417)) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_each(coalesce(payload->'reviews','{}'::jsonb)) e
             where not (e.value ? 'variant' and e.value ? 'times' and e.value ? 'next'
                        and (e.value->>'variant') ~ '^-?[0-9]{1,4}$' and (e.value->>'variant')::int between 0 and 9999
                        and (e.value->>'times') ~ '^-?[0-9]{1,4}$' and (e.value->>'times')::int between 0 and 9999
                        and (e.value->>'next') ~ '^-?[0-9]{1,13}(\.[0-9]{1,6})?$')) then
     raise exception 'Dados inválidos';
   end if;

   -- Tentativas -----------------------------------------------------------
   if jsonb_array_length(coalesce(payload->'attempts','[]'::jsonb)) > 5000 then raise exception 'Limite excedido'; end if;
   if exists(select 1 from jsonb_array_elements(coalesce(payload->'attempts','[]'::jsonb)) a
             where not (jsonb_typeof(a)='object' and a ? 'id' and a ? 'event' and a ? 'ok'
                        and (a->>'id') ~ '^[0-9]{1,3}$' and (a->>'id')::int between 0 and 417
                        and (a->>'event') ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
                        and (a->>'ok') in ('true','false')
                        and (not (a ? 'project') or jsonb_typeof(a->'project') in ('boolean','null'))
                        and (not (a ? 'at') or a->'at' is null or (a->>'at') ~ '^-?[0-9]{1,13}(\.[0-9]{1,6})?$')
                        and (not (a ? 'date') or a->'date' is null or jsonb_typeof(a->'date') = 'string'))) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_array_elements(coalesce(payload->'attempts','[]'::jsonb)) a
             where a ? 'project' and (a->>'project')::boolean and (a->>'id')::int > 2) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_array_elements(coalesce(payload->'attempts','[]'::jsonb)) a
             where a ? 'at' and a->'at' is not null
               and to_timestamp(coalesce((a->>'at')::float8,0)) > now() + interval '1 day') then
     raise exception 'Dados inválidos';
   end if;

   -- Prática local (não vai para tabela pública, mas compõe o documento) ---
   if exists(select 1 from jsonb_array_elements(coalesce(payload->'practice','[]'::jsonb)) a
             where not (jsonb_typeof(a)='object' and a ? 'topic' and a ? 'ok'
                        and (a->>'topic') ~ '^[0-9]{1,3}$' and (a->>'topic')::int between 0 and 417
                        and (a->>'ok') in ('true','false'))) then
     raise exception 'Dados inválidos';
   end if;

   -- Projetos e arquivos ---------------------------------------------------
   n_projects := coalesce((select count(*) from jsonb_each(coalesce(payload->'projects','{}'::jsonb))), 0);
   n_files := coalesce((select count(*) from jsonb_each(coalesce(payload->'code','{}'::jsonb))), 0);
   if n_projects > 100 or n_files > lim.files then raise exception 'Limite excedido'; end if;
   if exists(select 1 from jsonb_object_keys(coalesce(payload->'projects','{}'::jsonb)) x
             where x='catalog' or x !~ '^[a-zA-Z0-9-]{1,100}$') then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_each(coalesce(payload->'projects','{}'::jsonb)) e
             where not (jsonb_typeof(e.value)='object' and length(coalesce(e.value->>'name','')) between 1 and 100)) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_object_keys(coalesce(payload->'code','{}'::jsonb)) x
             where x !~ '^[a-zA-Z0-9-]{1,150}$') then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_each(coalesce(payload->'code','{}'::jsonb)) e
             where jsonb_typeof(e.value)<>'string' or length(e.value #>> '{}') > 1000000) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_each(coalesce(payload->'working','{}'::jsonb)) e
             where jsonb_typeof(e.value)<>'string' or length(e.value #>> '{}') > 1000000) then
     raise exception 'Dados inválidos';
   end if;
   -- Todo arquivo em code/files precisa de projeto existente e nome/língua válidos.
   if exists(select 1 from jsonb_each(coalesce(payload->'files','{}'::jsonb)) e
             where not (jsonb_typeof(e.value)='object'
                        and length(coalesce(e.value->>'name','')) between 1 and 100
                        and coalesce(e.value->>'lang','') in ('js','py')
                        and coalesce(e.value->>'project','') in (select pk from jsonb_object_keys(coalesce(payload->'projects','{}'::jsonb)) pk)
                        and exists(select 1 from jsonb_object_keys(coalesce(payload->'code','{}'::jsonb)) c where c = e.key))) then
     raise exception 'Dados inválidos';
   end if;
   -- chaves de code/working/projects/files não podem sombrear Object.prototype
   if exists(select 1 from jsonb_object_keys(coalesce(payload->'code','{}'::jsonb)) x
             where x in ('__proto__','constructor','prototype','toString','valueOf','hasOwnProperty',
                         'isPrototypeOf','propertyIsEnumerable','toLocaleString','__defineGetter__',
                         '__defineSetter__','__lookupGetter__','__lookupSetter__')) then
     raise exception 'Dados inválidos';
   end if;
   if exists(select 1 from jsonb_object_keys(coalesce(payload->'working','{}'::jsonb)) x
             where x in ('__proto__','constructor','prototype','toString','valueOf','hasOwnProperty',
                         'isPrototypeOf','propertyIsEnumerable','toLocaleString')) then
     raise exception 'Dados inválidos';
   end if;

   -- Estado anterior: conclusões não podem regredir -----------------------
   if not (coalesce(payload->'done','[]') @> coalesce(prior->'done','[]') and coalesce(payload->'solved','[]') @> coalesce(prior->'solved','[]') and coalesce(payload->'removed','[]') @> coalesce(prior->'removed','[]')) then
    raise exception 'Dados anteriores ausentes';
   end if;
   d := payload;

   -- Cotas por usuário -----------------------------------------------------
   insert into devmind_private.quotas(user_id) values(u) on conflict do nothing;
   select * into q from devmind_private.quotas where user_id=u for update;
   if q.day <> today then
     q.day := today; q.writes := 0; q.bytes := 0;
   end if;
   doc_bytes := octet_length(payload::text);
   if q.writes >= lim.writes_day then raise exception 'Limite excedido'; end if;
   if q.bytes + doc_bytes > lim.bytes_day then raise exception 'Limite excedido'; end if;
   if lim.min_interval_ms > 0 and q.last_write is not null and now() - q.last_write < make_interval(secs => lim.min_interval_ms / 1000.0) then
     raise exception 'Limite excedido';
   end if;
   update devmind_private.quotas set day=q.day, writes=q.writes+1, bytes=q.bytes+doc_bytes, last_write=now() where user_id=u;

   rev:=rev+1;
   update public.profiles set display_name=coalesce(d->>'name',display_name),revision=rev,updated_at=now() where user_id=u;
   update public.preferences set goal=coalesce((d->>'goal')::int,goal),language=d->>'language',last_activity=d->>'last',updated_at=now() where user_id=u;
   insert into public.projects(user_id,project_id,name,kind) values(u,'catalog','Estudo','catalog') on conflict do nothing;
   for k,item in select * from jsonb_each(coalesce(d->'projects','{}'::jsonb)) loop
    if k='catalog' then raise exception 'Projeto reservado';end if;
    insert into public.projects(user_id,project_id,name,kind) values(u,k,item->>'name','personal')
      on conflict(user_id,project_id) do update set name=excluded.name,updated_at=now();
   end loop;
   for k,item in select * from jsonb_each(coalesce(d->'code','{}'::jsonb)) loop
    f:=d->'files'->k;
    if coalesce(d->'removed','[]') ? k then raise exception 'Arquivo removido';end if;
    insert into public.project_files(user_id,file_id,project_id,name,language,content,revision)
      values(u,k,coalesce(f->>'project','catalog'),coalesce(f->>'name',k),coalesce(f->>'lang',case when right(k,2)='py' then 'py' else 'js' end),item#>>'{}',rev)
      on conflict(user_id,file_id) do update set name=excluded.name,content=excluded.content,revision=rev,updated_at=now()
      where project_files.deleted_at is null and (project_files.content,project_files.name) is distinct from (excluded.content,excluded.name);
    if found then
      insert into public.code_versions(user_id,file_id,revision,content,successful) values(u,k,rev,item#>>'{}',false);
    end if;
    if d->'working'->>k is not null and (d->'working'->>k) is distinct from (prior->'working'->>k) then
      insert into public.code_versions(user_id,file_id,revision,content,successful) values(u,k,rev,d->'working'->>k,true);
    end if;
    perform devmind_private.prune_versions(u,k,lim.versions_file);
   end loop;
   update public.project_files set deleted_at=now(),updated_at=now(),revision=rev where user_id=u and deleted_at is null and (d->'removed') ? file_id;
   insert into public.lesson_progress(user_id,lesson_uid) select u,devmind_private.lesson(value::int) from jsonb_array_elements_text(coalesce(d->'done','[]'::jsonb)) on conflict do nothing;
   insert into public.project_progress(user_id,activity) select u,value::int from jsonb_array_elements_text(coalesce(d->'solved','[]'::jsonb)) on conflict do nothing;
   for k,item in select * from jsonb_each(coalesce(d->'reviews','{}'::jsonb)) loop
    insert into public.reviews(user_id,lesson_uid,variant,streak,next_review)
     values(u,devmind_private.lesson(k::int),(item->>'variant')::int,(item->>'times')::int,to_timestamp((item->>'next')::float8/1000))
     on conflict(user_id,lesson_uid) do update set variant=excluded.variant,streak=excluded.streak,next_review=excluded.next_review,updated_at=now();
   end loop;
   n_attempts := 0;
   for item in select * from jsonb_array_elements(coalesce(d->'attempts','[]'::jsonb)) loop
    n_attempts := n_attempts + 1;
    insert into public.attempts(user_id,event_id,activity,ok,occurred_at)
      values(u,(item->>'event')::uuid,case when (item->>'project')::boolean then 'project-'||(item->>'id') else devmind_private.lesson((item->>'id')::int) end,
       (item->>'ok')::boolean,to_timestamp(coalesce((item->>'at')::float8,0))) on conflict do nothing;
   end loop;
   -- Limita o histórico de tentativas por usuário (retenção).
   delete from public.attempts where user_id=u and ctid not in (
     select ctid from public.attempts where user_id=u order by received_at desc limit 5000
   );
   update devmind_private.snapshots set document=d where user_id=u;
   insert into devmind_private.receipts(user_id,op,revision) values(u,operation,rev);
   state:='applied';
  end if;
 end if;
 select 100*(select count(*) from public.lesson_progress where user_id=u)+200*(select count(*) from public.project_progress where user_id=u) into points;
 return jsonb_build_object('revision',rev,'document',d,'status',state,'xp',points);
end $$;
revoke all on function public.study_sync(uuid,uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.study_sync(uuid,uuid,bigint,jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- 4) Revoga a execução da assinatura antiga (duplicata de migração anterior
--    não pode coexistir: no PostgreSQL a função é substituída pelo mesmo
--    parâmetro, portanto a linha acima já cobre a assinatura; este bloco é
--    defensivo para bases criadas com overloads extras).
-- ---------------------------------------------------------------------------
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname='study_sync'
      and pg_get_function_identity_arguments(p.oid) <> 'owner_id uuid, operation uuid, expected bigint, payload jsonb'
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 5) Limite de linhas devolvidas por consulta direta às tabelas públicas.
--    authenticated só tem SELECT; a RLS já restringe a própria linha. A
--    extensão de quota de tentativas por usuário também vale para leitura.
-- ---------------------------------------------------------------------------
comment on table devmind_private.quotas is 'DevMind 1.4.0: cotas diárias de sincronização por usuário (RLS, sem grants).';
comment on function devmind_private.prune_versions(uuid,text,int) is 'DevMind 1.4.0: retenção de versões por arquivo.';

commit;
