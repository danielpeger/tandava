\i helpers.sql
-- Owner location edits (LOC-*): 00054 lets an owner or admin update their
-- studio's location. Other studios, students, deletes and studio_id moves fail.

DO $$
DECLARE n int; v text; ok boolean;
  v_loc uuid := 'aaaaaaaa-1000-0000-0000-000000000001';
BEGIN
  -- LOC-01: an owner updates their own location.
  PERFORM pg_temp.as_user(pg_temp.id('staff_a'));
  UPDATE locations
     SET name = 'Yoga Loft', address_line1 = 'Fő tér 1', city = 'Gödöllő', country = 'HU',
         rooms = '["Fő terem"]'::jsonb, amenities = ARRAY['Parkoló']
   WHERE id = v_loc;
  GET DIAGNOSTICS n = ROW_COUNT;
  EXECUTE 'RESET ROLE';
  SELECT city INTO v FROM locations WHERE id = v_loc;
  PERFORM pg_temp.ok(n = 1 AND v = 'Gödöllő', 'LOC-01', 'owner updates own location');

  -- LOC-02: another studio's owner changes nothing here.
  PERFORM pg_temp.as_user(pg_temp.id('staff_b'));
  UPDATE locations SET name = 'hijacked' WHERE id = v_loc;
  GET DIAGNOSTICS n = ROW_COUNT;
  EXECUTE 'RESET ROLE';
  SELECT name INTO v FROM locations WHERE id = v_loc;
  PERFORM pg_temp.ok(n = 0 AND v = 'Yoga Loft', 'LOC-02', 'other studio owner cannot update it');

  -- LOC-03: a student cannot change a location.
  PERFORM pg_temp.as_user(pg_temp.id('student_a1'));
  UPDATE locations SET city = 'Budapest' WHERE id = v_loc;
  GET DIAGNOSTICS n = ROW_COUNT;
  EXECUTE 'RESET ROLE';
  SELECT city INTO v FROM locations WHERE id = v_loc;
  PERFORM pg_temp.ok(n = 0 AND v = 'Gödöllő', 'LOC-03', 'student cannot update a location');

  -- LOC-04: studio_id cannot change, and a blank name is rejected.
  PERFORM pg_temp.as_user(pg_temp.id('staff_a'));
  BEGIN
    UPDATE locations SET studio_id = pg_temp.id('studio_b') WHERE id = v_loc;
    ok := false;
  EXCEPTION WHEN insufficient_privilege THEN ok := true;
  END;
  BEGIN
    UPDATE locations SET name = '   ' WHERE id = v_loc;
    ok := false;
  EXCEPTION WHEN check_violation THEN ok := ok AND true;
  END;
  EXECUTE 'RESET ROLE';
  PERFORM pg_temp.ok(ok AND (SELECT studio_id FROM locations WHERE id = v_loc) = pg_temp.id('studio_a'),
                     'LOC-04', 'studio_id stays put and a blank name is rejected');

  -- LOC-05: nobody deletes a location, and the browser cannot insert another.
  PERFORM pg_temp.as_user(pg_temp.id('staff_a'));
  PERFORM pg_temp.expect_denied(format('DELETE FROM locations WHERE id = %L', v_loc), 'LOC-05');
  PERFORM pg_temp.expect_denied(
    format('INSERT INTO locations (studio_id, name) VALUES (%L, %L)', pg_temp.id('studio_a'), 'Second'),
    'LOC-05');
  EXECUTE 'RESET ROLE';
  PERFORM pg_temp.ok(EXISTS (SELECT 1 FROM locations WHERE id = v_loc),
                     'LOC-05', 'location delete and extra insert are denied');
END $$;
