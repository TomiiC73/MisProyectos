-- Regla 3: el fin tiene que ser posterior al inicio (el CHECK de la tabla también lo exige,
-- pero así el error llega como fechas-invalidas).
CREATE TRIGGER trg_reserva_fechas_validas
BEFORE INSERT ON reserva
WHEN NEW.fin <= NEW.inicio
BEGIN
    SELECT RAISE(ABORT, 'fechas-invalidas|La fecha de fin tiene que ser posterior a la de inicio.');
END;
