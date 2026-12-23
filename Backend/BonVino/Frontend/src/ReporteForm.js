import React, { useRef, useState } from "react";
import axios from "axios";

// Vacía = misma dirección que la web (así se publica en Despliegue/)
const API = process.env.REACT_APP_API_URL ?? "http://localhost:8084";

const TIPOS_DE_RESEÑA = { premium: "Premium", normal: "Normal", amigo: "Amigos" };

const ARCHIVOS = {
    excel: { nombre: "ReporteRankingVinos.xlsx", etiqueta: "Excel" },
    pdf: { nombre: "ReporteRankingVinos.pdf", etiqueta: "PDF" },
};

const puntaje = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const precio = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

// "2022-12-31" → "31/12/2022", sin pasar por Date para no correr el día por la zona horaria
const fecha = (iso) => iso.split("-").reverse().join("/");

function descargar(contenido, nombre) {
    const url = URL.createObjectURL(contenido);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    // La descarga puede empezar después del click: se libera recién en el próximo ciclo
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

function Ranking({ vinos, filtros, titulo }) {
    return (
        <section className="bv-resultado" aria-labelledby="bv-ranking-title">
            <h2 id="bv-ranking-title" ref={titulo} tabIndex={-1}>
                Ranking de vinos
            </h2>
            <p className="bv-resumen">
                Reseñas: {TIPOS_DE_RESEÑA[filtros.tipoReseña]} · {fecha(filtros.fechaDesde)} al {fecha(filtros.fechaHasta)}
            </p>

            {vinos.length === 0 ? (
                <p className="bv-vacio">
                    No hay reseñas de ese tipo en el período. Probá con un rango de fechas más amplio.
                </p>
            ) : (
                <table className="bv-tabla">
                    <thead>
                        <tr>
                            <th scope="col">Puesto</th>
                            <th scope="col">Vino</th>
                            <th scope="col" className="bv-num">Puntaje</th>
                            <th scope="col" className="bv-num">Precio</th>
                            <th scope="col">Bodega</th>
                            <th scope="col">Varietal</th>
                            <th scope="col">Región</th>
                            <th scope="col">País</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vinos.map((vino) => (
                            <tr key={vino.puesto}>
                                <td data-label="Puesto" className="bv-puesto">{vino.puesto}</td>
                                <th scope="row" data-label="Vino">{vino.nombre}</th>
                                <td data-label="Puntaje" className="bv-num bv-puntaje">{puntaje.format(vino.puntaje)}</td>
                                <td data-label="Precio" className="bv-num">{precio.format(vino.precio)}</td>
                                <td data-label="Bodega">{vino.bodega}</td>
                                <td data-label="Varietal">{vino.varietal}</td>
                                <td data-label="Región">{vino.region}</td>
                                <td data-label="País">{vino.pais}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}

function ReporteForm() {
    const [inputDTO, setInputDTO] = useState({
        fechaDesde: "",
        fechaHasta: "",
        tipoReseña: "",
        tipoVisualizacion: "pantalla",
    });
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [descargado, setDescargado] = useState("");
    // Se guarda con los filtros usados: el formulario puede cambiar después
    const [resultado, setResultado] = useState(null);

    const tituloRanking = useRef(null);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setInputDTO({ ...inputDTO, [name]: value });
    };

    const generarReporte = async (event) => {
        event.preventDefault();
        const archivo = ARCHIVOS[inputDTO.tipoVisualizacion];

        setCargando(true);
        setError("");
        setDescargado("");
        try {
            const { data } = await axios.post(`${API}/vinos/reporte-ranking-vinos`, inputDTO, {
                responseType: archivo ? "blob" : "json",
            });

            if (archivo) {
                descargar(data, archivo.nombre);
                setDescargado(`Se descargó ${archivo.nombre}.`);
            } else {
                setResultado({ vinos: data, filtros: inputDTO });
                setTimeout(() => tituloRanking.current?.focus(), 0);
            }
        } catch (err) {
            setError(
                err.response
                    ? "El servidor rechazó la solicitud (" + err.response.status + "). Revisá las fechas y los filtros."
                    : "No se pudo conectar con el servidor. Verificá que el backend esté en ejecución."
            );
        } finally {
            setCargando(false);
        }
    };

    const periodoInvalido =
        inputDTO.fechaDesde && inputDTO.fechaHasta && inputDTO.fechaHasta < inputDTO.fechaDesde;

    const archivoElegido = ARCHIVOS[inputDTO.tipoVisualizacion];

    return (
        <main className="bv-page">
            <header className="bv-hero">
                <p className="bv-eyebrow">Bodegas · Ranking de reseñas</p>
                <h1>
                    Bon<span>Vino</span>
                </h1>
                <p className="bv-lede">Encontrá el vino correcto: los 10 mejor puntuados según el tipo de reseña que elijas.</p>
            </header>

            <form className="bv-card" onSubmit={generarReporte} aria-labelledby="bv-form-title">
                <h2 id="bv-form-title">Parámetros del ranking</h2>

                <div className="bv-row">
                    <label>
                        Fecha desde
                        <input
                            type="date"
                            name="fechaDesde"
                            value={inputDTO.fechaDesde}
                            onChange={handleChange}
                            required
                        />
                    </label>
                    <label>
                        Fecha hasta
                        <input
                            type="date"
                            name="fechaHasta"
                            value={inputDTO.fechaHasta}
                            onChange={handleChange}
                            min={inputDTO.fechaDesde || undefined}
                            required
                            aria-invalid={periodoInvalido ? "true" : undefined}
                        />
                    </label>
                </div>
                {periodoInvalido && (
                    <p className="bv-field-error" role="alert">La fecha hasta no puede ser anterior a la fecha desde.</p>
                )}

                <div className="bv-row">
                    <label>
                        Tipo de reseña
                        <select name="tipoReseña" value={inputDTO.tipoReseña} onChange={handleChange} required>
                            <option value="">Seleccionar</option>
                            {Object.entries(TIPOS_DE_RESEÑA).map(([valor, texto]) => (
                                <option key={valor} value={valor}>{texto}</option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Formato
                        <select name="tipoVisualizacion" value={inputDTO.tipoVisualizacion} onChange={handleChange} required>
                            <option value="pantalla">Pantalla</option>
                            <option value="excel">Excel</option>
                            <option value="pdf">PDF</option>
                        </select>
                    </label>
                </div>

                <button id="generar-reporte" className="bv-btn bv-btn-primary" type="submit" disabled={!!periodoInvalido || cargando}>
                    {cargando ? "Generando…" : archivoElegido ? `Descargar ${archivoElegido.etiqueta}` : "Ver ranking"}
                </button>

                <div className="bv-feedback" aria-live="polite">
                    {descargado && <p className="bv-ok">{descargado}</p>}
                    {error && <p className="bv-error">{error}</p>}
                </div>
            </form>

            {resultado && <Ranking vinos={resultado.vinos} filtros={resultado.filtros} titulo={tituloRanking} />}
        </main>
    );
}

export default ReporteForm;
