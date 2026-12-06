-- Cantidad de vehículos con los filtros de get_all_vehiculos.
SELECT COUNT(*) AS total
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
      );
