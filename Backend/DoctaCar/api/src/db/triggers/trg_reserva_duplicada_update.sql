-- Regla 5: un cliente no puede tener dos reservas activas (pendientes o confirmadas) del mismo
-- auto con fechas que se superpongan.
CREATE TRIGGER trg_reserva_duplicada_update
AFTER UPDATE OF estado, vehiculo_id, cliente_id, inicio, fin ON reserva
WHEN NEW.estado IN ('PENDIENTE', 'CONFIRMADA')
BEGIN
    SELECT RAISE(ABORT, 'reserva-duplicada|El cliente ya tiene una reserva de este vehículo en fechas que se superponen.')
    WHERE EXISTS (
        SELECT 1 FROM reserva r
        WHERE r.vehiculo_id = NEW.vehiculo_id
          AND r.cliente_id = NEW.cliente_id
          AND r.id <> NEW.id
          AND r.estado IN ('PENDIENTE', 'CONFIRMADA')
          AND r.inicio < NEW.fin
          AND NEW.inicio < r.fin
    );
END;
