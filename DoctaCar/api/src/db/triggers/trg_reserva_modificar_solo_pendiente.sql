-- El vehículo, el cliente y las fechas solo se cambian mientras la reserva está PENDIENTE.
CREATE TRIGGER trg_reserva_modificar_solo_pendiente
BEFORE UPDATE OF vehiculo_id, cliente_id, inicio, fin ON reserva
WHEN OLD.estado <> 'PENDIENTE'
  AND (NEW.vehiculo_id <> OLD.vehiculo_id OR NEW.cliente_id <> OLD.cliente_id
       OR NEW.inicio <> OLD.inicio OR NEW.fin <> OLD.fin)
BEGIN
    SELECT RAISE(ABORT, 'estado-invalido|Solo se puede modificar una reserva PENDIENTE.');
END;
