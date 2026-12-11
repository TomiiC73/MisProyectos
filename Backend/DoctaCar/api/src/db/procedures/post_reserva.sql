INSERT INTO reserva (vehiculo_id, cliente_id, inicio, fin, precio)
VALUES (:vehiculo_id, :cliente_id, :inicio, :fin, :precio)
RETURNING id;
