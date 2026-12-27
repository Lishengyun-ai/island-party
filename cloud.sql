create table if not exists public.tt_saves (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 rev bigint not null default 1,
 data jsonb not null check (jsonb_typeof(data)='object' and octet_length(data::text)<65536)
);
alter table public.tt_saves enable row level security;
revoke all on public.tt_saves from anon, authenticated;
create or replace function public.tt_read() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('rev',rev,'data',data) from public.tt_saves where owner=auth.uid()
$$;
create or replace function public.tt_write(expected bigint,payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'login required'; end if;
 if expected=0 then
  insert into public.tt_saves(owner,data) values(auth.uid(),payload) on conflict do nothing returning jsonb_build_object('rev',rev,'data',data) into result;
 else
  update public.tt_saves set data=payload,rev=rev+1 where owner=auth.uid() and rev=expected returning jsonb_build_object('rev',rev,'data',data) into result;
 end if;
 return result;
end $$;
revoke execute on function public.tt_read(),public.tt_write(bigint,jsonb) from public,anon;
grant execute on function public.tt_read(),public.tt_write(bigint,jsonb) to authenticated;
