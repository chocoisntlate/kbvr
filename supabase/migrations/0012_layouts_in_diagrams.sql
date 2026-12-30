-- Diagrams now carry their own layouts (`data.layouts`) instead of opening on
-- the viewer's default layout.
-- Run this after deploying the app: older versions drop `layouts` on save.

-- Existing diagrams keep looking the same to their owner. A private layout is
-- only copied by its own owner, and never into a public diagram.
update diagrams d
set data = d.data || jsonb_build_object('layouts', jsonb_build_array(l.data))
from profiles p
join layouts l on l.id = p.default_layout_id
where p.id = d.owner_id
  and not d.data ? 'layouts'
  and (l.is_public or (l.owner_id = d.owner_id and not d.is_public));

-- Like diagrams_data_shape in 0010_protect_post_columns.sql.
alter table diagrams add constraint diagrams_layouts_shape check (
  coalesce(jsonb_typeof(data -> 'layouts'), 'array') = 'array'
) not valid;

-- shortcut: profiles.default_layout_id is unused but kept so that the app can
-- be rolled back; drop it once this version has proven itself.
