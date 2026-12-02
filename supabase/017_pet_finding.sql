-- 017_pet_finding.sql: lost pets.
--
-- A lost pet is stored as a case in the same missing_persons table, with
-- kind = 'pet'. That way pets get everything cases already have: photos, the
-- live map, sightings, the 2 / 5 / 10 km alerts, posters and "found" alerts.
--
-- Differences from a missing person:
--   * no police check: a pet case goes live straight away (the 5-cases-a-day
--     limit from 007 still stops spam, and admins can still close a case)
--   * no face matching (the AI model only understands human faces)
--   * extra details: species (dog / cat / bird / other), breed, colour
--
-- Safe to run more than once.

alter table public.missing_persons
  add column if not exists kind    text not null default 'person',
  add column if not exists species text,
  add column if not exists breed   text,
  add column if not exists colour  text;

-- allowed values (dropped first so running this file twice works)
alter table public.missing_persons drop constraint if exists missing_persons_kind_check;
alter table public.missing_persons add constraint missing_persons_kind_check
  check (kind in ('person', 'pet'));
alter table public.missing_persons drop constraint if exists missing_persons_species_check;
alter table public.missing_persons add constraint missing_persons_species_check
  check (species is null or species in ('dog', 'cat', 'bird', 'other'));
alter table public.missing_persons drop constraint if exists missing_persons_breed_check;
alter table public.missing_persons add constraint missing_persons_breed_check
  check (breed is null or char_length(breed) <= 60);
alter table public.missing_persons drop constraint if exists missing_persons_colour_check;
alter table public.missing_persons add constraint missing_persons_colour_check
  check (colour is null or char_length(colour) <= 60);

-- Pets' age can be 0-40 and they have no height; people keep the old rules
-- (the old age check 0-120 already covers pets, so nothing to change there).

create index if not exists missing_persons_kind_idx on public.missing_persons (kind);

-- A new case: same as before, except a pet case starts 'active' (live) at once.
create or replace function public.prepare_new_case()
returns trigger
language plpgsql set search_path = public
as $$
begin
  if not public.is_trusted_backend() then
    new.reported_by             := auth.uid();
    new.status                  := 'pending';
    new.rejection_reason        := null;
    new.verified_by             := null;
    new.verified_at             := null;
    new.found_at                := null;
    new.alert_radius_km         := 2;
    new.alert_radius_updated_at := null;
    if new.kind = 'pet' then
      new.status      := 'active';  -- pets don't wait for police
      new.verified_at := now();      -- the alert timer starts now
      new.height_cm   := null;
    else
      new.species := null;
      new.breed   := null;
      new.colour  := null;
    end if;
  end if;
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

-- Anyone who is logged in (also a normal "public" user) may report their own
-- lost pet. Missing PERSONS still need a family / police / admin account.
drop policy if exists "Anyone signed in can report a lost pet" on public.missing_persons;
create policy "Anyone signed in can report a lost pet"
  on public.missing_persons for insert to authenticated
  with check (kind = 'pet');

-- Face matching: skip pets (their photos have no human face to read)
create or replace function public.cases_needing_faces(p_limit int default 10)
returns table (case_id uuid, photo_path text)
language sql stable security definer set search_path = public
as $$
  select m.id, m.photo_path
  from missing_persons m
  where m.status in ('pending', 'active')
    and m.kind = 'person'
    and m.photo_path is not null
    and not exists (
      select 1 from case_faces f where f.case_id = m.id and f.photo_path = m.photo_path
    )
  order by m.created_at
  limit p_limit;
$$;

create or replace function public.case_photos_needing_faces(p_limit int default 10)
returns table (photo_id uuid, case_id uuid, photo_path text)
language sql stable security definer set search_path = public
as $$
  select p.id, p.case_id, p.photo_path from case_photos p
  join missing_persons m on m.id = p.case_id and m.kind = 'person'
  where not exists (select 1 from case_photo_faces f where f.photo_id = p.id)
  order by p.created_at
  limit p_limit;
$$;

revoke all on function public.cases_needing_faces(int) from public, anon, authenticated;
revoke all on function public.case_photos_needing_faces(int) from public, anon, authenticated;
grant execute on function public.cases_needing_faces(int) to service_role;
grant execute on function public.case_photos_needing_faces(int) to service_role;
