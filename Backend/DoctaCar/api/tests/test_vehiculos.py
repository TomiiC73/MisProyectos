from tests.conftest import auth

NUEVO = {
    "patente": "AA111BB",
    "marca": "Fiat",
    "modelo": "Mobi",
    "anio": 2024,
    "categoria": "ECONOMICO",
    "tarifaDiaria": 18000,
    "sucursal": "Aeropuerto",
}


def test_listar_y_filtrar(cliente):
    todos = cliente.get("/api/v1/vehiculos", headers=auth()).json()
    assert len(todos) == 50
    assert set(todos[0]) == {
        "id",
        "patente",
        "marca",
        "modelo",
        "anio",
        "categoria",
        "tarifaDiaria",
        "sucursal",
        "estado",
    }
    suv = cliente.get("/api/v1/vehiculos?categoria=SUV", headers=auth()).json()
    assert {"AF456GH", "GHI789"} <= {v["patente"] for v in suv}


def test_filtro_por_disponibilidad(cliente):
    cronos = reserva = cliente.get("/api/v1/reservas?estado=CONFIRMADA", headers=auth()).json()[0]
    params = {"disponibleDesde": reserva["inicio"], "disponibleHasta": reserva["fin"]}
    libres = cliente.get("/api/v1/vehiculos", params=params, headers=auth()).json()
    ids = {v["id"] for v in libres}
    assert cronos["vehiculoId"] not in ids
    assert all(v["estado"] == "DISPONIBLE" for v in libres)
    assert len(libres) == 47


def test_filtro_disponibilidad_incompleto_400(cliente):
    r = cliente.get("/api/v1/vehiculos?disponibleDesde=2030-01-01T00:00:00Z", headers=auth())
    assert r.status_code == 400


def test_crear_obtener_modificar(cliente):
    r = cliente.post("/api/v1/vehiculos", json=NUEVO, headers=auth())
    assert r.status_code == 201
    vehiculo = r.json()
    assert vehiculo["estado"] == "DISPONIBLE"
    assert cliente.get(f"/api/v1/vehiculos/{vehiculo['id']}", headers=auth()).json() == vehiculo
    cambios = {k: v for k, v in NUEVO.items() if k != "patente"} | {"estado": "EN_MANTENIMIENTO", "tarifaDiaria": 19000}
    r = cliente.put(f"/api/v1/vehiculos/{vehiculo['id']}", json=cambios, headers=auth())
    assert r.status_code == 200
    assert r.json()["estado"] == "EN_MANTENIMIENTO"
    assert r.json()["tarifaDiaria"] == 19000


def test_patente_duplicada_409(cliente):
    r = cliente.post("/api/v1/vehiculos", json=NUEVO | {"patente": "AE123BC"}, headers=auth())
    assert r.status_code == 409
    assert r.json()["type"] == "patente-duplicada"
    assert "AE123BC" in r.json()["detail"]


def test_validacion_400_con_errores(cliente):
    r = cliente.post("/api/v1/vehiculos", json=NUEVO | {"patente": "xx", "anio": 1800}, headers=auth())
    assert r.status_code == 400
    cuerpo = r.json()
    assert cuerpo["type"] == "validacion"
    assert {e["campo"] for e in cuerpo["errores"]} == {"patente", "anio"}


def test_campos_de_mas_400(cliente):
    r = cliente.post("/api/v1/vehiculos", json=NUEVO | {"color": "rojo"}, headers=auth())
    assert r.status_code == 400


def test_put_no_acepta_baja(cliente):
    cambios = {k: v for k, v in NUEVO.items() if k != "patente"} | {"estado": "BAJA"}
    assert cliente.put("/api/v1/vehiculos/2", json=cambios, headers=auth()).status_code == 400


def test_no_encontrado_404(cliente):
    r = cliente.get("/api/v1/vehiculos/999", headers=auth())
    assert r.status_code == 404
    assert r.json()["type"] == "no-encontrado"


def test_baja(cliente):
    assert cliente.delete("/api/v1/vehiculos/5", headers=auth()).status_code == 204
    assert cliente.get("/api/v1/vehiculos/5", headers=auth()).json()["estado"] == "BAJA"
    # Una baja repetida no es un error.
    assert cliente.delete("/api/v1/vehiculos/5", headers=auth()).status_code == 204


def test_baja_con_reservas_confirmadas_409(cliente):
    r = cliente.delete("/api/v1/vehiculos/1", headers=auth())
    assert r.status_code == 409
    assert r.json()["type"] == "vehiculo-con-reservas"


def test_no_se_modifica_un_vehiculo_dado_de_baja(cliente):
    cambios = {k: v for k, v in NUEVO.items() if k != "patente"} | {"estado": "DISPONIBLE"}
    r = cliente.put("/api/v1/vehiculos/7", json=cambios, headers=auth())
    assert r.status_code == 409


def test_catalogo_publico_solo_disponibles(cliente):
    catalogo = cliente.get("/api/v1/catalogo")
    assert catalogo.status_code == 200
    assert catalogo.json()
    assert {v["estado"] for v in catalogo.json()} == {"DISPONIBLE"}


def test_catalogo_periodo_incompleto_400(cliente):
    r = cliente.get("/api/v1/catalogo", params={"disponibleDesde": "2030-01-01T10:00:00Z"})
    assert r.status_code == 400


def test_paginado_lo_calcula_el_backend(cliente):
    r = cliente.get("/api/v1/vehiculos", params={"pagina": 2, "tamanio": 20}, headers=auth())
    assert r.status_code == 200
    assert len(r.json()) == 20
    assert r.json()[0]["id"] == 21
    assert r.headers["x-total-count"] == "50"
    assert r.headers["x-total-paginas"] == "3"
    assert r.headers["x-pagina"] == "2"
    ultima = cliente.get("/api/v1/vehiculos", params={"pagina": 3, "tamanio": 20}, headers=auth())
    assert len(ultima.json()) == 10


def test_sin_paginado_devuelve_todo(cliente):
    r = cliente.get("/api/v1/vehiculos", headers=auth())
    assert len(r.json()) == 50
    assert r.headers["x-total-paginas"] == "1"


def test_paginado_invalido_400(cliente):
    assert cliente.get("/api/v1/vehiculos?pagina=0", headers=auth()).status_code == 400
    assert cliente.get("/api/v1/vehiculos?tamanio=101", headers=auth()).status_code == 400


def test_busqueda_y_total_filtrado(cliente):
    r = cliente.get("/api/v1/vehiculos", params={"texto": "kangoo", "pagina": 1, "tamanio": 2}, headers=auth())
    assert len(r.json()) == 2
    assert all(v["modelo"] == "Kangoo" for v in r.json())
    assert int(r.headers["x-total-count"]) > 2
    assert cliente.get("/api/v1/vehiculos", params={"texto": "%"}, headers=auth()).json() == []


def test_orden_por_precio_en_el_catalogo(cliente):
    precios = [v["tarifaDiaria"] for v in cliente.get("/api/v1/catalogo?orden=precio-asc&pagina=1&tamanio=12").json()]
    assert precios == sorted(precios)
    assert cliente.get("/api/v1/catalogo?orden=otro").status_code == 400
    assert cliente.get("/api/v1/catalogo?pagina=1&tamanio=12").headers["x-total-count"] == "48"
