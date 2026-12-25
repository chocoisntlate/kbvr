-- Posts saved before their owner chose a display name used to fall back to the
-- owner's Google name or email as the public author name. New posts can't
-- (0010 fills the name from profiles only); this repairs the existing rows.

update diagrams d set owner_display_name = p.display_name
  from auth.users u left join profiles p on p.id = u.id
  where u.id = d.owner_id
    and p.display_name is distinct from d.owner_display_name
    and (
      p.display_name is not null
      or lower(d.owner_display_name) = lower(u.email)
      or d.owner_display_name = u.raw_user_meta_data ->> 'full_name'
    );

update layouts l set owner_display_name = p.display_name
  from auth.users u left join profiles p on p.id = u.id
  where u.id = l.owner_id
    and p.display_name is distinct from l.owner_display_name
    and (
      p.display_name is not null
      or lower(l.owner_display_name) = lower(u.email)
      or l.owner_display_name = u.raw_user_meta_data ->> 'full_name'
    );
