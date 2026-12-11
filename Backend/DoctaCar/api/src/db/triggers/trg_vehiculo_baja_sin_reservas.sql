-- Regla 9: no se puede dar de baja un auto que tenga reservas confirmadas a futuro.
CREATE TRIGGER trg_vehiculo_baja_sin_reservas
BEFORE UPDATE OF estado ON vehiculo
WHEN NEW.estado = 'BAJA' AND OLD.estado <> 'BAJA'
BEGIN
    SELECT RAISE(ABORT, 'vehiculo-con-reservas|El vehículo tiene reservas confirmadas a futuro.')
    WHERE EXISTS (
        SELECT 1 FROM reserva r
        WHERE r.vehiculo_id = NEW.id
          AND r.estado = 'CONFIRMADA'
          AND r.fin > strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
    );
END;
