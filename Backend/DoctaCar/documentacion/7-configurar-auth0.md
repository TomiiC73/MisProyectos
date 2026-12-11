# Configurar Auth0

Auth0 autentica a los **sistemas** que usan la API y ofrece un ingreso alternativo al panel. Las
personas tienen cuentas propias ([ADR-0008](5-decisiones/0008-cuentas-del-panel.md)).

## 1. Crear la API

En **Applications > APIs > Create API**:

| Campo | Valor |
|---|---|
| Name | `API Alquiler de Vehiculos` |
| Identifier (audience) | `https://api.alquiler-vehiculos.utn` |
| Signing algorithm | RS256 |

En **Permissions** agregar `read:vehiculos`, `write:vehiculos`, `read:reservas`, `write:reservas` y
`confirm:reservas`.

## 2. Crear los clientes Machine to Machine

En **Applications > Create Application > Machine to Machine**:

| Cliente | Autorizar en la API | Para qué |
|---|---|---|
| Integrador | Los cinco scopes | Operar la API. |
| Consulta | Solo `read:vehiculos` | Mostrar un `403`. |

## 3. Configurar el ingreso al panel (opcional)

1. Crear una aplicación **Single Page Application**.
2. En **Allowed Callback URLs** cargar `http://localhost:3001/api/v1/auth/auth0/retorno`.
3. En **Allowed Logout URLs** y **Allowed Web Origins** cargar `http://localhost:3001`.
4. En la API, dejar **User-delegated Access** en *All apps allowed*.

Solo entra quien ya tiene una cuenta de doctaCar con el mismo email verificado.

## 4. Completar `.env`

```bash
AUTH0_DOMAIN=tu-tenant.us.auth0.com
AUTH0_AUDIENCE=https://api.alquiler-vehiculos.utn
AUTH0_SPA_CLIENT_ID=client-id-de-la-spa
AUTH0_JWKS_URL=
AUTH0_ISSUER=
```

`AUTH0_JWKS_URL` y `AUTH0_ISSUER` quedan vacíos con un tenant real. Después:

```bash
docker compose up -d --force-recreate api worker
```

## 5. Obtener un token

```bash
curl -s https://tu-tenant.us.auth0.com/oauth/token \
  -H 'content-type: application/json' \
  -d '{"grant_type":"client_credentials","client_id":"CLIENT_ID","client_secret":"CLIENT_SECRET","audience":"https://api.alquiler-vehiculos.utn"}'
```

## 6. Llamar a la API

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/v1/vehiculos
```

## Probar sin un tenant

`docker compose --profile pruebas` levanta un Auth0 simulado. Es solo para pruebas locales y CI.

```bash
AUTH0_JWKS_URL=http://auth0-simulado:8090/.well-known/jwks.json \
AUTH0_ISSUER=http://localhost:8090/ \
docker compose --profile pruebas up -d --wait
```

```bash
curl -s http://localhost:8090/oauth/token \
  -H 'content-type: application/json' \
  -d '{"grant_type":"client_credentials","client_id":"integrador","client_secret":"secreto-integrador","audience":"https://api.alquiler-vehiculos.utn"}'
```

## Errores comunes

| Error | Causa |
|---|---|
| `Callback URL mismatch` | La URL no coincide con la del paso 3. |
| `Service not found` | El Identifier no coincide con `AUTH0_AUDIENCE`. |
| `401` con un token válido | La API sigue apuntando a otro issuer: revisar `.env`. |
| `403` | El cliente no tiene ese scope autorizado. |
