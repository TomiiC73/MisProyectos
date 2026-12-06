-- Lista vehículos. Todos los filtros son opcionales (NULL = sin filtro).
-- Con :desde y :hasta devuelve solo los que se pueden reservar en ese período.
-- :limite -1 devuelve todas las filas. get_total_vehiculos usa los mismos filtros.
SELECT v.*
FROM vehiculo v
WHERE (:categoria IS NULL OR v.categoria = :categoria)
  AND (:sucursal IS NULL OR v.sucursal = :sucursal)
  AND (:estado IS NULL OR v.estado = :estado)
  AND (
        :texto IS NULL
        OR lower(v.marca || ' ' || v.modelo || ' ' || v.patente || ' ' || v.categoria) LIKE :texto ESCAPE '\'
      )
  AND (
        :desde IS NULL OR :hasta IS NULL
        OR (
            v.estado = 'DISPONIBLE'
            AND NOT EXISTS (
                SELECT 1 FROM reserva r
                WHERE r.vehiculo_id = v.id
                  AND r.estado = 'CONFIRMADA'
                  AND r.inicio < :hasta
                  AND :desde < r.fin
            )
        )
      )
ORDER BY
  CASE WHEN :orden = 'precio-asc' THEN v.tarifa_diaria END ASC,
  CASE WHEN :orden = 'precio-desc' THEN v.tarifa_diaria END DESC,
  CASE WHEN :orden = 'disponibilidad' THEN
    CASE v.estado WHEN 'DISPONIBLE' THEN 0 WHEN 'EN_MANTENIMIENTO' THEN 1 ELSE 2 END
  END ASC,
  CASE WHEN :orden IN ('nombre', 'disponibilidad') THEN v.marca || ' ' || v.modelo END COLLATE NOCASE ASC,
  v.id
LIMIT :limite OFFSET :desplazamiento;
