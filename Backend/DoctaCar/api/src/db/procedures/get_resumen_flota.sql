SELECT COUNT(*) AS total,
       COALESCE(SUM(estado = 'DISPONIBLE'), 0) AS disponibles,
       COALESCE(SUM(estado = 'EN_MANTENIMIENTO'), 0) AS en_mantenimiento,
       COALESCE(SUM(estado = 'BAJA'), 0) AS de_baja
FROM vehiculo;
