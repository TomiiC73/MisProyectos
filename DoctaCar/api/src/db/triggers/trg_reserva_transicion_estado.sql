-- Transiciones válidas de una reserva:
--   PENDIENTE  -> CONFIRMADA, RECHAZADA o CANCELADA
--   CONFIRMADA -> CANCELADA, solo antes de que empiece
CREATE TRIGGER trg_reserva_transicion_estado
BEFORE UPDATE OF estado ON reserva
WHEN NEW.estado <> OLD.estado
BEGIN
    SELECT RAISE(ABORT, 'estado-invalido|La reserva no se puede pasar a ese estado desde su estado actual.')
    WHERE NOT (
        (OLD.estado = 'PENDIENTE' AND NEW.estado IN ('CONFIRMADA', 'RECHAZADA', 'CANCELADA'))
        OR (OLD.estado = 'CONFIRMADA' AND NEW.estado = 'CANCELADA')
    );
    SELECT RAISE(ABORT, 'estado-invalido|La reserva confirmada ya empezó y no se puede cancelar.')
    WHERE OLD.estado = 'CONFIRMADA'
      AND NEW.estado = 'CANCELADA'
      AND OLD.inicio <= strftime('%Y-%m-%dT%H:%M:%SZ', 'now');
END;
