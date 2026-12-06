"""Auth0 simulado: emite JWT RS256 con client_credentials, solo para pruebas locales y CI.

Imita los dos endpoints de Auth0 que usa el proyecto:

- GET  /.well-known/jwks.json  clave pública para validar la firma.
- POST /oauth/token            token de acceso para un cliente Machine to Machine.

Usa solo la biblioteca estándar de Python: la clave RSA se genera al arrancar con
Miller-Rabin y la firma es RSASSA-PKCS1-v1_5 con SHA-256 (RS256). No sirve para producción.

Uso: python servidor.py
"""

import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

PUERTO = int(os.getenv("PUERTO", "8090"))
ISSUER = os.getenv("ISSUER", "http://localhost:8090/")
AUDIENCE = os.getenv("AUDIENCE", "https://api.alquiler-vehiculos.utn")
DURACION_TOKEN = int(os.getenv("DURACION_TOKEN", "3600"))

TODOS_LOS_SCOPES = "read:vehiculos write:vehiculos read:reservas write:reservas confirm:reservas"

# Los mismos dos clientes M2M que en Auth0 (ADR-0004). Los secretos son de ejemplo.
CLIENTES = {
    os.getenv("INTEGRADOR_CLIENT_ID", "integrador"): {
        "secreto": os.getenv("INTEGRADOR_CLIENT_SECRET", "secreto-integrador"),
        "scopes": TODOS_LOS_SCOPES.split(),
    },
    os.getenv("CONSULTA_CLIENT_ID", "consulta"): {
        "secreto": os.getenv("CONSULTA_CLIENT_SECRET", "secreto-consulta"),
        "scopes": ["read:vehiculos"],
    },
}

# Prefijo DigestInfo de SHA-256 (RFC 8017, sección 9.2).
DIGEST_INFO_SHA256 = bytes.fromhex("3031300d060960864801650304020105000420")

log = logging.getLogger("auth0-simulado")


# Clave RSA


def _es_primo(n: int, rondas: int = 40) -> bool:
    if n < 2:
        return False
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37):
        if n % p == 0:
            return n == p
    d, r = n - 1, 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for _ in range(rondas):
        a = secrets.randbelow(n - 3) + 2
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(r - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def _primo(bits: int) -> int:
    while True:
        candidato = secrets.randbits(bits) | (1 << (bits - 1)) | (1 << (bits - 2)) | 1
        if _es_primo(candidato):
            return candidato


def generar_clave(bits: int = 2048) -> dict:
    e = 65537
    while True:
        p, q = _primo(bits // 2), _primo(bits // 2)
        fi = (p - 1) * (q - 1)
        if p != q and fi % e != 0:
            n = p * q
            if n.bit_length() == bits:
                return {"n": n, "e": e, "d": pow(e, -1, fi)}


def _b64url(datos: bytes) -> str:
    return base64.urlsafe_b64encode(datos).rstrip(b"=").decode()


def _entero_a_bytes(valor: int) -> bytes:
    return valor.to_bytes((valor.bit_length() + 7) // 8, "big")


CLAVE = generar_clave()
KID = hashlib.sha256(_entero_a_bytes(CLAVE["n"])).hexdigest()[:16]
JWKS = {
    "keys": [
        {
            "kty": "RSA",
            "use": "sig",
            "alg": "RS256",
            "kid": KID,
            "n": _b64url(_entero_a_bytes(CLAVE["n"])),
            "e": _b64url(_entero_a_bytes(CLAVE["e"])),
        }
    ]
}


def firmar_rs256(mensaje: bytes) -> bytes:
    largo = (CLAVE["n"].bit_length() + 7) // 8
    t = DIGEST_INFO_SHA256 + hashlib.sha256(mensaje).digest()
    em = b"\x00\x01" + b"\xff" * (largo - len(t) - 3) + b"\x00" + t
    firma = pow(int.from_bytes(em, "big"), CLAVE["d"], CLAVE["n"])
    return firma.to_bytes(largo, "big")


def emitir_token(client_id: str, audience: str, scopes: list[str]) -> str:
    ahora = int(time.time())
    header = {"alg": "RS256", "typ": "JWT", "kid": KID}
    claims = {
        "iss": ISSUER,
        "sub": f"{client_id}@clients",
        "aud": audience,
        "iat": ahora,
        "exp": ahora + DURACION_TOKEN,
        "scope": " ".join(scopes),
        "gty": "client-credentials",
        "azp": client_id,
    }
    partes = [_b64url(json.dumps(x, separators=(",", ":")).encode()) for x in (header, claims)]
    firma = firmar_rs256(".".join(partes).encode())
    return ".".join([*partes, _b64url(firma)])


# Servidor HTTP


class Manejador(BaseHTTPRequestHandler):
    server_version = "Auth0Simulado/1.0"

    def log_message(self, formato, *args):  # silencia el log por defecto de http.server
        pass

    def _responder(self, status: int, cuerpo: dict) -> None:
        datos = json.dumps(cuerpo).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(datos)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(datos)
        log.info(json.dumps({"metodo": self.command, "path": self.path, "status": status}))

    def _error(self, status: int, error: str, descripcion: str) -> None:
        self._responder(status, {"error": error, "error_description": descripcion})

    def do_OPTIONS(self):  # noqa: N802
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):  # noqa: N802
        if self.path == "/.well-known/jwks.json":
            self._responder(200, JWKS)
        elif self.path == "/health":
            self._responder(200, {"status": "ok"})
        else:
            self._error(404, "not_found", "Ruta inexistente.")

    def do_POST(self):  # noqa: N802
        if self.path != "/oauth/token":
            self._error(404, "not_found", "Ruta inexistente.")
            return
        largo = int(self.headers.get("Content-Length") or 0)
        crudo = self.rfile.read(largo).decode() if largo else ""
        tipo = self.headers.get("Content-Type", "")
        try:
            if "application/json" in tipo:
                datos = json.loads(crudo or "{}")
            else:
                datos = {k: v[0] for k, v in parse_qs(crudo).items()}
        except json.JSONDecodeError:
            self._error(400, "invalid_request", "El cuerpo no es JSON válido.")
            return

        if datos.get("grant_type") != "client_credentials":
            self._error(400, "unsupported_grant_type", "Solo se admite grant_type=client_credentials.")
            return
        client_id = str(datos.get("client_id", ""))
        cliente = CLIENTES.get(client_id)
        if cliente is None or not hmac.compare_digest(str(datos.get("client_secret", "")), cliente["secreto"]):
            self._error(401, "access_denied", "Unauthorized")
            return
        audience = datos.get("audience")
        if audience != AUDIENCE:
            self._error(403, "access_denied", f"Service not enabled within domain: {audience}")
            return
        # Como Auth0: si se piden scopes, se entregan solo los que el cliente tiene autorizados.
        scopes = cliente["scopes"]
        if datos.get("scope"):
            scopes = [s for s in str(datos["scope"]).split() if s in scopes]
        self._responder(
            200,
            {
                "access_token": emitir_token(client_id, audience, scopes),
                "token_type": "Bearer",
                "expires_in": DURACION_TOKEN,
                "scope": " ".join(scopes),
            },
        )


def main() -> None:
    logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(message)s")
    servidor = ThreadingHTTPServer(("0.0.0.0", PUERTO), Manejador)
    log.info(json.dumps({"mensaje": "Auth0 simulado escuchando", "puerto": PUERTO, "issuer": ISSUER, "kid": KID}))
    servidor.serve_forever()


if __name__ == "__main__":
    main()
