SELECT u.*, c.dni AS cliente_dni, c.estado AS cliente_estado, c.licencia_vencimiento
FROM usuario u LEFT JOIN cliente c ON c.id = u.cliente_id
WHERE u.email = :email;
