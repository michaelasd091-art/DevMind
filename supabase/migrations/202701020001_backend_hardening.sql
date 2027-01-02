-- Endurecimento aditivo do backend (agente 19, DevMind 1.4.0).
-- Não altera o contrato com o cliente: apenas rejeita IDs fora da faixa com erro
-- claro (em vez de violação NOT NULL) e alinha a checagem de reviews com lesson_progress.
begin;

-- 1) reviews.lesson_uid passa a ter exatamente a mesma checagem de lesson_progress.
-- NOT VALID + VALIDATE para não falhar em bases existentes (as linhas atuais já são
-- válidas, pois só entram via devmind_private.lesson()).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'reviews_lesson_uid_check'
      and conrelid = 'public.reviews'::regclass
  ) then
    alter table public.reviews
      add constraint reviews_lesson_uid_check
      check (
        lesson_uid ~ '^base-([0-9]|1[0-7])$'
        or (lesson_uid ~ '^DM-[0-9]{3}$' and lesson_uid between 'DM-001' and 'DM-400')
      ) not valid;
    alter table public.reviews validate constraint reviews_lesson_uid_check;
  end if;
end $$;

-- 2) study_sync idêntico ao da migration inicial, com validação de faixa/estrutura
-- antes de gravar. Um payload com IDs fora do intervalo agora retorna 'Dados inválidos'
-- (mesma mensagem do contrato), em vez de quebrar a transação com NOT NULL/check.
create or replace function public.study_sync(owner_id uuid, operation uuid default null, expected bigint default null, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid := auth.uid(); rev bigint; d jsonb; prior jsonb; state text:='read'; item jsonb; k text; f jsonb; points int;
begin
 if u is null or owner_id is distinct from u or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) then
   raise exception 'Sessão inválida' using errcode='42501';
 end if;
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
   if payload is null or jsonb_typeof(payload)<>'object' or octet_length(payload::text)>12000000 or
      payload - array['name','goal','language','last','current','done','solved','reviews','attempts','code','working','projects','files','removed','practice','imports','answers'] <> '{}'::jsonb then
    raise exception 'Dados inválidos';
   end if;
   d:=payload;
   -- Faixa e estrutura dos identificadores (espelha a validação do cliente).
   if exists(select 1 from jsonb_array_elements_text(coalesce(d->'done','[]'::jsonb)) v
             where not (v ~ '^[0-9]{1,3}$' and v::int between 0 and 417))
      or exists(select 1 from jsonb_array_elements_text(coalesce(d->'solved','[]'::jsonb)) v
                where not (v ~ '^[0-9]$' and v::int between 0 and 2))
      or exists(select 1 from jsonb_each(coalesce(d->'reviews','{}'::jsonb)) e
                where not (e.key ~ '^[0-9]{1,3}$' and e.key::int between 0 and 417))
      or exists(select 1 from jsonb_array_elements(coalesce(d->'attempts','[]'::jsonb)) a
                where not (a ? 'id' and a ? 'event' and a ? 'ok'
                           and (a->>'id') ~ '^[0-9]{1,3}$' and (a->>'id')::int between 0 and 417
                           and (a->>'event') ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
                           and (a->>'ok') in ('true','false')))
      or exists(select 1 from jsonb_each(coalesce(d->'reviews','{}'::jsonb)) e
                where not (e.value ? 'variant' and e.value ? 'times' and e.value ? 'next'
                           and (e.value->>'variant') ~ '^-?[0-9]+$'
                           and (e.value->>'times') ~ '^-?[0-9]+$'
                           and (e.value->>'next') ~ '^-?[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?$')) then
    raise exception 'Dados inválidos';
   end if;
   if not (coalesce(d->'done','[]') @> coalesce(prior->'done','[]') and coalesce(d->'solved','[]') @> coalesce(prior->'solved','[]') and coalesce(d->'removed','[]') @> coalesce(prior->'removed','[]')) then
    raise exception 'Dados anteriores ausentes';
   end if;
   rev:=rev+1;
   update public.profiles set display_name=coalesce(d->>'name',display_name),revision=rev,updated_at=now() where user_id=u;
   update public.preferences set goal=coalesce((d->>'goal')::int,goal),language=d->>'language',last_activity=d->>'last',updated_at=now() where user_id=u;
   insert into public.projects(user_id,project_id,name,kind) values(u,'catalog','Estudo','catalog') on conflict do nothing;
   for k,item in select * from jsonb_each(d->'projects') loop
    if k='catalog' then raise exception 'Projeto reservado';end if;
    insert into public.projects(user_id,project_id,name,kind) values(u,k,item->>'name','personal')
      on conflict(user_id,project_id) do update set name=excluded.name,updated_at=now();
   end loop;
   for k,item in select * from jsonb_each(d->'code') loop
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
   end loop;
   update public.project_files set deleted_at=now(),updated_at=now(),revision=rev where user_id=u and deleted_at is null and (d->'removed') ? file_id;
   insert into public.lesson_progress(user_id,lesson_uid) select u,devmind_private.lesson(value::int) from jsonb_array_elements_text(d->'done') on conflict do nothing;
   insert into public.project_progress(user_id,activity) select u,value::int from jsonb_array_elements_text(d->'solved') on conflict do nothing;
   for k,item in select * from jsonb_each(d->'reviews') loop
    insert into public.reviews(user_id,lesson_uid,variant,streak,next_review)
     values(u,devmind_private.lesson(k::int),(item->>'variant')::int,(item->>'times')::int,to_timestamp((item->>'next')::float8/1000))
     on conflict(user_id,lesson_uid) do update set variant=excluded.variant,streak=excluded.streak,next_review=excluded.next_review,updated_at=now();
   end loop;
   for item in select * from jsonb_array_elements(d->'attempts') loop
    insert into public.attempts(user_id,event_id,activity,ok,occurred_at)
      values(u,(item->>'event')::uuid,case when (item->>'project')::boolean then 'project-'||(item->>'id') else devmind_private.lesson((item->>'id')::int) end,
       (item->>'ok')::boolean,to_timestamp(coalesce((item->>'at')::float8,0))) on conflict do nothing;
   end loop;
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
commit;
