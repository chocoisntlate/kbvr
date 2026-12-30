-- RLS decides which rows a user may write, not which columns. Without column
-- grants anyone could use the public API key to forge is_official, save_count,
-- created_at or another author's name on their own posts.

revoke insert, update on diagrams, layouts, profiles from anon, authenticated;

grant insert (owner_id, data, is_public, forked_from_id),
      update (data, is_public, updated_at)
  on diagrams to authenticated;
grant insert (owner_id, data, is_public, forked_from_id),
      update (data, is_public, updated_at)
  on layouts to authenticated;

-- `id` is in the update grant because upserts set every column they send; the
-- RLS check still pins it to the caller. login_email stays server-only.
grant insert (id, display_name, default_layout_id),
      update (id, display_name, default_layout_id)
  on profiles to authenticated;

/* ---------- owner_display_name comes from profiles ---------- */

-- coalesce keeps a name set by the service role for an owner with no profile.
create function set_owner_display_name() returns trigger
  language plpgsql
  set search_path = public
as $$
begin
  new.owner_display_name := coalesce(
    (select display_name from profiles where id = new.owner_id),
    new.owner_display_name
  );
  return new;
end;
$$;

create trigger diagrams_set_owner_display_name
  before insert on diagrams
  for each row execute function set_owner_display_name();
create trigger layouts_set_owner_display_name
  before insert on layouts
  for each row execute function set_owner_display_name();

-- security definer: users can no longer write owner_display_name themselves.
create function sync_owner_display_name() returns trigger
  language plpgsql
  security definer
  set search_path = public
as $$
begin
  if new.display_name is not null then
    update diagrams set owner_display_name = new.display_name
      where owner_id = new.id
        and owner_display_name is distinct from new.display_name;
    update layouts set owner_display_name = new.display_name
      where owner_id = new.id
        and owner_display_name is distinct from new.display_name;
  end if;
  return null;
end;
$$;

create trigger profiles_sync_owner_display_name
  after insert or update of display_name on profiles
  for each row execute function sync_owner_display_name();

-- Same rule as RESERVED_DISPLAY_NAMES in features/account/validation.ts, for
-- callers that skip the app. The service role may still assign the name.
create function reject_reserved_display_name() returns trigger
  language plpgsql
  set search_path = public
as $$
begin
  if current_user = 'authenticated'
    and lower(btrim(new.display_name)) = 'kbvr'
    and (tg_op = 'INSERT' or new.display_name is distinct from old.display_name)
  then
    raise exception 'That display name is reserved' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger profiles_reject_reserved_display_name
  before insert or update of display_name on profiles
  for each row execute function reject_reserved_display_name();

/* ---------- Minimal shape of `data` ---------- */

-- The app validates `data` fully; this only stops direct API writes that would
-- crash the editor for everyone who opens the post. `not valid` leaves
-- existing rows alone.
alter table diagrams add constraint diagrams_data_shape check (
  coalesce(jsonb_typeof(data -> 'name'), '') = 'string'
  and coalesce(jsonb_typeof(data -> 'shortcuts'), '') = 'array'
) not valid;
alter table layouts add constraint layouts_data_shape check (
  coalesce(jsonb_typeof(data -> 'name'), '') = 'string'
  and coalesce(jsonb_typeof(data -> 'rows'), '') = 'array'
) not valid;
