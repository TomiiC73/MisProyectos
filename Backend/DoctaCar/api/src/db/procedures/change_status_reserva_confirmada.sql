UPDATE reserva SET estado = 'CONFIRMADA' WHERE id = :id RETURNING id;
