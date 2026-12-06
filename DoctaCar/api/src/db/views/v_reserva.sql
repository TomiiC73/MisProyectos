-- Reserva con el DNI del cliente y el id del contrato, como la devuelve la API.
CREATE VIEW v_reserva AS
SELECT r.id,
       r.vehiculo_id,
       c.dni AS cliente_dni,
       r.cliente_id,
       r.inicio,
       r.fin,
       r.estado,
       r.precio,
       r.motivo_rechazo,
       ct.id AS contrato_id,
       r.notificada_en
FROM reserva r
JOIN cliente c ON c.id = r.cliente_id
LEFT JOIN contrato ct ON ct.reserva_id = r.id;
