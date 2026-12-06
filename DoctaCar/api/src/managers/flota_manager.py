from src.services.vehiculo_service import VehiculoService


class FlotaManager:
    """El resumen lo pide el sistema de reportes con la API key o el panel con su sesión."""

    def get_resumen(self) -> dict:
        return VehiculoService().get_resumen_flota()
