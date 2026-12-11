-- La reserva no se borra: pasa a CANCELADA. Las transiciones válidas las controla
-- trg_reserva_transicion_estado.
UPDATE reserva SET estado = 'CANCELADA' WHERE id = :id RETURNING id;
