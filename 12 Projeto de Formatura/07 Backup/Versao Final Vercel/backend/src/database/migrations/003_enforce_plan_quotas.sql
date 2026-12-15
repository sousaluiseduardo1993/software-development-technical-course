CREATE OR REPLACE FUNCTION sbe_quota_key(table_name TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN CASE table_name
    WHEN 'habitos' THEN 'habitos'
    WHEN 'refeicoes' THEN 'refeicoes'
    WHEN 'treinos' THEN 'treinos'
    WHEN 'agenda_eventos' THEN 'agenda'
    ELSE NULL
  END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

CREATE OR REPLACE FUNCTION sbe_enforce_plan_quota()
RETURNS TRIGGER AS $$
DECLARE
  quota_key TEXT := sbe_quota_key(TG_TABLE_NAME);
  quota_limit INTEGER := 0;
  current_usage INTEGER := 0;
BEGIN
  SELECT COALESCE((quota_json ->> quota_key)::integer, 0)
    INTO quota_limit
    FROM conta_planos
   WHERE usuario_id = NEW.usuario_id;

  IF quota_limit > 0 THEN
    EXECUTE format('SELECT COUNT(*) FROM %I WHERE usuario_id = $1', TG_TABLE_NAME)
      INTO current_usage
      USING NEW.usuario_id;
    IF current_usage >= quota_limit THEN
      RAISE EXCEPTION 'QUOTA_EXCEDIDA:%:%', quota_key, quota_limit USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION sbe_sync_plan_usage()
RETURNS TRIGGER AS $$
DECLARE
  quota_key TEXT := sbe_quota_key(TG_TABLE_NAME);
  owner_id BIGINT := COALESCE(NEW.usuario_id, OLD.usuario_id);
  current_usage INTEGER := 0;
BEGIN
  EXECUTE format('SELECT COUNT(*) FROM %I WHERE usuario_id = $1', TG_TABLE_NAME)
    INTO current_usage
    USING owner_id;
  UPDATE conta_planos
     SET uso_json = jsonb_set(COALESCE(uso_json, '{}'::jsonb), ARRAY[quota_key], to_jsonb(current_usage), TRUE)
   WHERE usuario_id = owner_id;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  quota_table TEXT;
BEGIN
  FOREACH quota_table IN ARRAY ARRAY['habitos', 'refeicoes', 'treinos', 'agenda_eventos'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', 'trg_' || quota_table || '_quota_enforce', quota_table);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE INSERT ON %I FOR EACH ROW EXECUTE FUNCTION sbe_enforce_plan_quota()',
      'trg_' || quota_table || '_quota_enforce',
      quota_table
    );
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', 'trg_' || quota_table || '_quota_sync', quota_table);
    EXECUTE format(
      'CREATE TRIGGER %I AFTER INSERT OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION sbe_sync_plan_usage()',
      'trg_' || quota_table || '_quota_sync',
      quota_table
    );
  END LOOP;
END;
$$;

UPDATE conta_planos cp
   SET uso_json = jsonb_build_object(
     'habitos', (SELECT COUNT(*) FROM habitos h WHERE h.usuario_id = cp.usuario_id),
     'refeicoes', (SELECT COUNT(*) FROM refeicoes r WHERE r.usuario_id = cp.usuario_id),
     'treinos', (SELECT COUNT(*) FROM treinos t WHERE t.usuario_id = cp.usuario_id),
     'agenda', (SELECT COUNT(*) FROM agenda_eventos a WHERE a.usuario_id = cp.usuario_id)
   );
