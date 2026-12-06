UPDATE reserva
SET estado = 'RECHAZADA', motivo_rechazo = :motivo
WHERE id = :id AND estado = 'PENDIENTE'
RETURNING id;
