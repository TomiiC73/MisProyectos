INSERT INTO sesion_usuario (usuario_id, familia, token_hash, expira_en)
VALUES (:usuario_id, :familia, :token_hash, :expira_en)
RETURNING *;
