INSERT INTO usuario (email, nombre, password_hash, rol, cliente_id)
VALUES (:email, :nombre, :password_hash, :rol, :cliente_id)
RETURNING *;
