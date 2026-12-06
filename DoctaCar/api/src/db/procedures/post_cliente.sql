-- Los carga el seed o el registro de cuentas. La licencia se completa antes del primer alquiler.
INSERT INTO cliente (dni, nombre, apellido, email, licencia_vencimiento, estado)
VALUES (:dni, :nombre, :apellido, :email, :licencia_vencimiento, :estado)
RETURNING *;
