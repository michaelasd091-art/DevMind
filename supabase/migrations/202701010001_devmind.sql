-- A single per-user revision serializes changes across files, progress and preferences.
begin;
create schema if not exists devmind_private;
revoke all on schema devmind_private from public,anon,authenticated;
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'dev' check(length(display_name) between 1 and 64),
 revision bigint not null default 0 check(revision>=0), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 goal smallint not null default 4 check(goal between 1 and 7), language text check(language in ('py','js')),
 last_activity text, updated_at timestamptz not null default now()
);
create table public.projects (
 user_id uuid not null references auth.users(id) on delete cascade,
 project_id text not null check(length(project_id) between 1 and 100), name text not null check(length(name) between 1 and 100),
 kind text not null check(kind in ('catalog','personal')), created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 primary key(user_id,project_id)
);
create table public.project_files (
 user_id uuid not null references auth.users(id) on delete cascade,
 file_id text not null check(length(file_id) between 1 and 150), project_id text not null, name text not null check(length(name) between 1 and 160),
 language text not null check(language in ('py','js')), content text not null check(octet_length(content)<=1048576),
 revision bigint not null, deleted_at timestamptz,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 primary key(user_id,file_id), foreign key(user_id,project_id) references public.projects(user_id,project_id) on delete cascade
);
create index files_parent on public.project_files(user_id,project_id);
create table public.code_versions (
 user_id uuid not null references auth.users(id) on delete cascade,
 file_id text not null, revision bigint not null, content text not null, successful boolean not null,
 created_at timestamptz not null default now(),primary key(user_id,file_id,revision,successful),
 foreign key(user_id,file_id) references public.project_files(user_id,file_id) on delete cascade
);
create table public.lesson_progress (
 user_id uuid not null references auth.users(id) on delete cascade,
 lesson_uid text not null check (lesson_uid ~ '^base-([0-9]|1[0-7])$' or (lesson_uid ~ '^DM-[0-9]{3}$' and lesson_uid between 'DM-001' and 'DM-400')),
 completed_at timestamptz not null default now(),primary key(user_id,lesson_uid)
);
create table public.project_progress (
 user_id uuid not null references auth.users(id) on delete cascade,activity smallint not null check(activity between 0 and 2),
 completed_at timestamptz not null default now(),primary key(user_id,activity)
);
create table public.attempts (
 user_id uuid not null references auth.users(id) on delete cascade, event_id uuid not null, activity text not null, ok boolean not null,
 occurred_at timestamptz not null,received_at timestamptz not null default now(),primary key(user_id,event_id)
);
create index attempts_activity on public.attempts(user_id,activity,occurred_at desc);
create table public.reviews (
 user_id uuid not null references auth.users(id) on delete cascade, lesson_uid text not null,
 variant integer not null check(variant>=0),streak integer not null check(streak>=0),next_review timestamptz not null,updated_at timestamptz not null default now(),
 primary key(user_id,lesson_uid)
);
create index review_due on public.reviews(user_id,next_review);
create table devmind_private.snapshots(
 user_id uuid primary key references auth.users(id) on delete cascade, document jsonb not null default '{}'
);
create table devmind_private.receipts(
 user_id uuid not null references auth.users(id) on delete cascade,op uuid not null,revision bigint not null,
 received_at timestamptz not null default now(),primary key(user_id,op)
);
do $$
declare t regclass;
begin
 foreach t in array array['public.profiles'::regclass,'public.preferences','public.projects','public.project_files','public.code_versions','public.attempts','public.lesson_progress','public.project_progress','public.reviews','devmind_private.snapshots','devmind_private.receipts'] loop
  execute format('alter table %s enable row level security',t);
  execute format('revoke all on %s from public, anon, authenticated',t);
  execute format('create policy owner_only on %s for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id)',t);
  if t::text not like 'devmind_private.%' then execute format('grant select on %s to authenticated',t);end if;
 end loop;
end $$;

create function devmind_private.lesson(n integer) returns text language sql immutable strict set search_path='' as $$
 select case when n between 0 and 17 then 'base-'||n when n between 18 and 417 then 'DM-'||lpad((n-17)::text,3,'0') else null end
$$;
-- A write is only possible through this checked transaction. The caller must match the session.
create function public.study_sync(owner_id uuid, operation uuid default null, expected bigint default null, payload jsonb default null)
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
