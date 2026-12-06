INSERT INTO vehiculo (patente, marca, modelo, anio, categoria, tarifa_diaria, sucursal)
VALUES (:patente, :marca, :modelo, :anio, :categoria, :tarifa_diaria, :sucursal)
RETURNING *;
