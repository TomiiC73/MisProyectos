-- Lo usa el worker. Si la reserva ya estaba notificada no cambia nada (idempotente).
UPDATE reserva
SET notificada_en = :notificada_en
WHERE id = :id AND notificada_en IS NULL
RETURNING id;
