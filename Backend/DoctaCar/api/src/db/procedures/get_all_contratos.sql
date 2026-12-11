-- Lista contratos con los datos de su reserva, cliente y vehículo.
-- :limite -1 devuelve todas las filas. get_total_contratos usa los mismos filtros.
SELECT c.id, c.numero, c.reserva_id, c.monto_total, c.emitido_en,
       r.cliente_dni, r.vehiculo_id, r.inicio, r.fin, r.estado AS estado_reserva,
       cl.nombre || ' ' || cl.apellido AS cliente_nombre,
       v.patente, v.marca || ' ' || v.modelo AS vehiculo_nombre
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
      )
ORDER BY c.id DESC
LIMIT :limite OFFSET :desplazamiento;
