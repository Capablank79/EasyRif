-- Fase 3 (Paso 3.2): FKs faltantes, trigger de protección en order_items e índices.

ALTER TABLE "raffle_numbers"
  ADD CONSTRAINT "raffle_numbers_reservation_fk"
  FOREIGN KEY ("reservation_id") REFERENCES "public"."orders"("id")
  ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "booklet_assignments"
  ADD CONSTRAINT "booklet_assignments_assigned_by_fk"
  FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id")
  ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "booklet_assignments"
  ADD CONSTRAINT "booklet_assignments_ended_by_fk"
  FOREIGN KEY ("ended_by") REFERENCES "public"."users"("id")
  ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "simulation_runs"
  ADD CONSTRAINT "simulation_runs_created_by_fk"
  FOREIGN KEY ("created_by") REFERENCES "public"."users"("id")
  ON DELETE set null ON UPDATE no action;
--> statement-breakpoint

CREATE INDEX "auth_sessions_expires_idx" ON "auth_sessions" USING btree ("expires_at");
--> statement-breakpoint
CREATE INDEX "audit_events_org_entity_action_idx" ON "audit_events" USING btree ("organization_id","entity_type","entity_id","action");
--> statement-breakpoint

-- Protege order_items ante modificaciones directas inconsistentes de holds_number, order_id y raffle_number_id.
CREATE FUNCTION order_items_guard_update() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  expected_holds boolean;
BEGIN
  IF NEW.order_id IS DISTINCT FROM OLD.order_id
     OR NEW.raffle_number_id IS DISTINCT FROM OLD.raffle_number_id THEN
    RAISE EXCEPTION 'order_id y raffle_number_id de order_items son inmutables';
  END IF;

  expected_holds := EXISTS (
    SELECT 1 FROM orders o WHERE o.id = NEW.order_id AND o.status IN ('pending', 'confirmed')
  );
  IF NEW.holds_number IS DISTINCT FROM expected_holds THEN
    RAISE EXCEPTION 'holds_number debe coincidir con el estado del pedido';
  END IF;

  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER order_items_guard_update BEFORE UPDATE ON order_items FOR EACH ROW EXECUTE FUNCTION order_items_guard_update();
