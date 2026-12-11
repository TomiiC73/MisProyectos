SELECT s.id
FROM sesion_usuario s
JOIN usuario u ON u.id = s.usuario_id
LEFT JOIN cliente c ON c.id = u.cliente_id
WHERE s.usuario_id = :usuario_id AND s.revocada = 0 AND s.usado_en IS NULL AND s.expira_en > :ahora
  AND COALESCE(c.estado, 'ACTIVO') <> 'BLOQUEADO'
LIMIT 1;
