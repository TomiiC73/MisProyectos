-- Solo se modifica una reserva PENDIENTE (lo controla trg_reserva_modificar_solo_pendiente).
UPDATE reserva
SET vehiculo_id = :vehiculo_id,
    cliente_id = :cliente_id,
    inicio = :inicio,
    fin = :fin,
    precio = :precio
WHERE id = :id
RETURNING id;
