CREATE TRIGGER trg_vehiculo_patente_inmutable
BEFORE UPDATE OF patente ON vehiculo
WHEN NEW.patente <> OLD.patente
BEGIN
    SELECT RAISE(ABORT, 'estado-invalido|La patente de un vehículo no se puede cambiar.');
END;
