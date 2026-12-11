-- El vehículo no se borra: pasa a BAJA. El trigger trg_vehiculo_baja_sin_reservas impide la
-- baja si tiene reservas confirmadas a futuro.
UPDATE vehiculo SET estado = 'BAJA' WHERE id = :id RETURNING *;
