UPDATE usuario SET email_verificado = 1, password_hash = :password_hash
WHERE id = :id;
