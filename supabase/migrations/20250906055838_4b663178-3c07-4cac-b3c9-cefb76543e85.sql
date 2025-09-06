-- Retry migration without IF NOT EXISTS (Postgres doesn't support it for policies)

-- 1) Delegations table
create table if not exists public.user_delegations (
  id uuid primary key default gen_random_uuid(),
  principal_user_id uuid not null,
  delegate_user_id uuid not null,
  organization_id uuid not null,
  created_at timestamptz not null default now(),
  unique (principal_user_id, delegate_user_id, organization_id)
);

alter table public.user_delegations enable row level security;

-- Policies for delegations
create policy "Principals or org admins can manage delegations"
  on public.user_delegations
  for all
  using ((principal_user_id = auth.uid()) or has_org_role(auth.uid(), organization_id, 'admin'))
  with check ((principal_user_id = auth.uid()) or has_org_role(auth.uid(), organization_id, 'admin'));

create policy "Delegates can view their delegations"
  on public.user_delegations
  for select
  using (delegate_user_id = auth.uid());

-- 2) Helper function
create or replace function public.can_create_mandate_for(_delegate uuid, _owner uuid, _org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    (_delegate = _owner)
    or has_org_role(_delegate, _org, 'admin')
    or exists (
      select 1 from public.user_delegations d
      where d.principal_user_id = _owner
        and d.delegate_user_id = _delegate
        and d.organization_id = _org
    );
$$;

-- 3) Additional INSERT policy on mandates for delegates
create policy "Delegates can create mandates for a principal"
  on public.mandates
  for insert
  with check (public.can_create_mandate_for(auth.uid(), owner_id, coalesce(organization_id, (select ou.organization_id from public.organization_users ou where ou.user_id = owner_id limit 1))));

-- 4) Trigger to auto-add creator as mandate member
create or replace function public.add_creator_as_mandate_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and NEW.owner_id is distinct from auth.uid() then
    insert into public.mandate_members (mandate_id, user_id, role)
    values (NEW.id, auth.uid(), 'viewer')
    on conflict do nothing;
  end if;
  return NEW;
end;
$$;

drop trigger if exists trg_add_creator_as_mandate_member on public.mandates;

create trigger trg_add_creator_as_mandate_member
after insert on public.mandates
for each row execute function public.add_creator_as_mandate_member();

-- 5) Allow mandate members to create matter templates
create policy "Mandate members can create matter templates"
  on public.matter_templates
  for insert
  with check (
    exists (
      select 1 from public.mandate_members mm
      where mm.mandate_id = matter_templates.mandate_id
        and mm.user_id = auth.uid()
    )
  );