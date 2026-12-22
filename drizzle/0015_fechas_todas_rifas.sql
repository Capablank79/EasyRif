-- BUILD-011: la programacion de cierre/sorteo es obligatoria al publicar cualquier modalidad.
-- Solo reemplaza una funcion de trigger; no modifica filas existentes.
CREATE OR REPLACE FUNCTION raffles_guard_dates() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status <> 'draft' AND OLD.sales_closes_at IS NOT NULL
     AND (NEW.sales_closes_at IS NULL OR NEW.sales_closes_at < OLD.sales_closes_at) THEN
    RAISE EXCEPTION 'el cierre de ventas solo puede extenderse una vez publicada la rifa';
  END IF;
  IF OLD.status = 'draft' AND NEW.status = 'published' THEN
    IF NEW.sales_closes_at IS NULL OR NEW.draw_at IS NULL THEN
      RAISE EXCEPTION 'la rifa requiere fecha de cierre de ventas y fecha de sorteo';
    END IF;
    IF NEW.sales_closes_at <= now() THEN
      RAISE EXCEPTION 'el cierre de ventas debe estar en el futuro para publicar';
    END IF;
    IF NEW.draw_at <= NEW.sales_closes_at THEN
      RAISE EXCEPTION 'el sorteo debe ser posterior al cierre de ventas';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
