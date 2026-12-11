from src.services.base import BaseService


class UsuarioService(BaseService):
    def get_by_email(self, email: str) -> dict | None:
        return self._call_one("get_usuario_by_email", email=email)

    def get_by_id(self, usuario_id: int) -> dict | None:
        return self._call_one("get_usuario_by_id", id=usuario_id)

    def post(self, email, nombre, password_hash, rol, cliente_id=None) -> dict:
        return self._call_one(
            "post_usuario", email=email, nombre=nombre, password_hash=password_hash, rol=rol, cliente_id=cliente_id
        )

    def put_intentos(self, usuario_id: int, intentos: int, bloqueado_hasta: str | None) -> None:
        self._call("put_usuario_intentos", id=usuario_id, intentos=intentos, bloqueado_hasta=bloqueado_hasta)

    def post_sesion(self, usuario_id: int, familia: str, token_hash: str, expira_en: str) -> None:
        self._call("post_sesion", usuario_id=usuario_id, familia=familia, token_hash=token_hash, expira_en=expira_en)

    def get_sesion(self, token_hash: str) -> dict | None:
        return self._call_one("get_sesion_by_hash", token_hash=token_hash)

    def put_sesion_usada(self, sesion_id: int, usado_en: str) -> None:
        self._call("put_sesion_usada", id=sesion_id, usado_en=usado_en)

    def revocar_sesiones(self, usuario_id: int) -> None:
        self._call("change_status_sesiones_usuario", usuario_id=usuario_id)

    def get_sesion_activa(self, usuario_id: int, ahora: str) -> dict | None:
        return self._call_one("get_sesion_activa", usuario_id=usuario_id, ahora=ahora)

    def put_verificado(self, usuario_id: int, password_hash: str) -> None:
        self._call("put_usuario_verificado", id=usuario_id, password_hash=password_hash)

    def revocar_familia(self, familia: str) -> None:
        self._call("change_status_familia_revocada", familia=familia)
