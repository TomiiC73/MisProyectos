-- Cantidad de contratos con los filtros de get_all_contratos.
SELECT COUNT(*) AS total
FROM contrato c
JOIN v_reserva r ON r.id = c.reserva_id
JOIN cliente cl ON cl.id = r.cliente_id
JOIN vehiculo v ON v.id = r.vehiculo_id
WHERE (:cliente_dni IS NULL OR r.cliente_dni = :cliente_dni)
  AND (:estado IS NULL OR r.estado = :estado)
  AND (
        :texto IS NULL
        OR lower(c.numero || ' ' || r.cliente_dni || ' ' || cl.nombre || ' ' || cl.apellido || ' '
                 || v.patente || ' ' || v.marca || ' ' || v.modelo) LIKE :texto ESCAPE '\'
      );
