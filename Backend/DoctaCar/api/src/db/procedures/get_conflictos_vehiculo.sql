-- Reservas confirmadas del vehículo que se superponen con [:inicio, :fin).
-- Si una termina a las 10:00 y otra empieza a las 10:00, no se superponen.
SELECT COUNT(*) AS cantidad
FROM reserva
WHERE vehiculo_id = :vehiculo_id
  AND estado = 'CONFIRMADA'
  AND id <> COALESCE(:excluir_id, -1)
  AND inicio < :fin
  AND :inicio < fin;
