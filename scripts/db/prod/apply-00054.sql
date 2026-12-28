-- Apply 00054 (owners edit their studio location) .
-- Paste all of it into the project's SQL editor and Run.
-- Needs keep_studio_id (00042) and my_admin_studio_ids (00026).
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'keep_studio_id')
     OR NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'my_admin_studio_ids') THEN
    RAISE EXCEPTION 'migration 00042 (owner catalog edits) is not applied; stop';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policy
     WHERE polrelid = 'public.locations'::regclass
       AND polname = 'Admins can edit locations'
  ) THEN
    RAISE EXCEPTION 'migration 00054 is already applied; stop';
  END IF;
  IF EXISTS (SELECT 1 FROM locations WHERE length(trim(name)) = 0) THEN
    RAISE EXCEPTION 'a location has a blank name; fix it before applying 00054';
  END IF;
END $$;

-- ===== 00054_owner_location_edits.sql =====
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

COMMIT;
