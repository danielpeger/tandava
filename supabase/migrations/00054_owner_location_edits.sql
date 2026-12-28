-- 00054: owners and admins edit their studio's location after onboarding.
--
-- locations had a read policy only. Onboarding wrote the row with the service
-- role, so the address, rooms and name could not change afterwards. This adds:
--   1. An UPDATE policy for owners and admins of the studio. No INSERT or
--      DELETE from the browser: a studio keeps the location onboarding created.
--   2. Column grants for the fields the settings form edits. studio_id,
--      is_primary and is_active stay server-only.
--   3. studio_id cannot change. The location name cannot be blank.

ALTER TABLE locations DROP CONSTRAINT IF EXISTS locations_name_present;
ALTER TABLE locations ADD CONSTRAINT locations_name_present
  CHECK (length(trim(name)) > 0);

DROP POLICY IF EXISTS "Admins can edit locations" ON locations;
CREATE POLICY "Admins can edit locations"
  ON locations FOR UPDATE TO authenticated
  USING (studio_id IN (SELECT my_admin_studio_ids()))
  WITH CHECK (studio_id IN (SELECT my_admin_studio_ids()));

DROP TRIGGER IF EXISTS locations_keep_studio_id ON locations;
CREATE TRIGGER locations_keep_studio_id
  BEFORE UPDATE OF studio_id ON locations
  FOR EACH ROW EXECUTE FUNCTION keep_studio_id();

GRANT UPDATE (name, address_line1, address_line2, city, state, zip, country, phone, rooms, amenities)
  ON public.locations TO authenticated;
