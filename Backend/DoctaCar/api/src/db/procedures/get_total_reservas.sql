-- Cantidad de reservas con los filtros de get_all_reservas.
SELECT COUNT(*) AS total
FROM v_reserva
WHERE (:estado IS NULL OR estado = :estado)
  AND (:cliente_dni IS NULL OR cliente_dni = :cliente_dni)
  AND (:vehiculo_id IS NULL OR vehiculo_id = :vehiculo_id);
