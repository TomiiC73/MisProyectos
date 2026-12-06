-- Regla 2: no puede haber dos reservas confirmadas del mismo auto con fechas que se superpongan.
-- Es la última barrera: la confirmación ya lo valida antes dentro de BEGIN IMMEDIATE.
CREATE TRIGGER trg_reserva_sin_superposicion_update
AFTER UPDATE OF estado, vehiculo_id, inicio, fin ON reserva
WHEN NEW.estado = 'CONFIRMADA'
BEGIN
    SELECT RAISE(ABORT, 'vehiculo-no-disponible|El vehículo ya está reservado en esas fechas.')
    WHERE EXISTS (
        SELECT 1 FROM reserva r
        WHERE r.vehiculo_id = NEW.vehiculo_id
          AND r.id <> NEW.id
          AND r.estado = 'CONFIRMADA'
          AND r.inicio < NEW.fin
          AND NEW.inicio < r.fin
    );
END;
