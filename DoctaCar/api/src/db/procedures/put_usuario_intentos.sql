UPDATE usuario SET intentos_fallidos = :intentos, bloqueado_hasta = :bloqueado_hasta
WHERE id = :id;
