-- El número se arma con el próximo id: CTR-000001, CTR-000002...
-- Corre dentro de la transacción de la confirmación (BEGIN IMMEDIATE), así que no hay carrera.
INSERT INTO contrato (reserva_id, numero, monto_total)
SELECT :reserva_id,
       printf('CTR-%06d', COALESCE((SELECT MAX(id) FROM contrato), 0) + 1),
       r.precio
FROM reserva r
WHERE r.id = :reserva_id
RETURNING *;
