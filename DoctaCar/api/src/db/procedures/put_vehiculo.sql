-- La patente no se modifica. La baja se hace con delete_vehiculo.
UPDATE vehiculo
SET marca = :marca,
    modelo = :modelo,
    anio = :anio,
    categoria = :categoria,
    tarifa_diaria = :tarifa_diaria,
    sucursal = :sucursal,
    estado = :estado
WHERE id = :id
RETURNING *;
