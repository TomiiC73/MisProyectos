-- :limite -1 devuelve todas las filas. get_total_reservas usa los mismos filtros.
SELECT *
FROM v_reserva
WHERE (:estado IS NULL OR estado = :estado)
  AND (:cliente_dni IS NULL OR cliente_dni = :cliente_dni)
  AND (:vehiculo_id IS NULL OR vehiculo_id = :vehiculo_id)
ORDER BY id
LIMIT :limite OFFSET :desplazamiento;
