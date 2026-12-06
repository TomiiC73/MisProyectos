import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

// Rediseño de presentación. La lógica y el contrato con la API (POST /vinos/reporte-ranking-vinos
// con fechaDesde, fechaHasta, tipoReseña y tipoVisualizacion) son los mismos de siempre.
function ReporteForm() {
    // Estado para manejar los datos del formulario
    const [inputDTO, setInputDTO] = useState({
        fechaDesde: "",
        fechaHasta: "",
        tipoReseña: "",
        tipoVisualizacion: "",
    });

    // Estado para controlar si el formulario se muestra o no
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    // Estado para mostrar el modal de confirmación
    const [mostrarModalConfirmacion, setMostrarModalConfirmacion] = useState(false);

    // Estado para mostrar el mensaje de éxito
    const [mensajeExito, setMensajeExito] = useState(false);

    // Estados de la llamada a la API
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    const botonConfirmar = useRef(null);

    const mostrarFormularioHandler = () => {
        setMostrarFormulario(true);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setInputDTO({ ...inputDTO, [name]: value });
    };

    // Mostrar el modal de confirmación cuando el usuario haga clic en "Generar reporte"
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setMostrarModalConfirmacion(true);
    };

    const confirmarReporte = async () => {
        setCargando(true);
        setError("");
        try {
            const response = await axios.post("http://localhost:8084/vinos/reporte-ranking-vinos", inputDTO);
            console.log(response);

            setMensajeExito(true);
            setMostrarModalConfirmacion(false);
            setMostrarFormulario(false);

            setTimeout(() => setMensajeExito(false), 5000);
        } catch (err) {
            console.error("Error al generar el reporte:", err);
            setMostrarModalConfirmacion(false);
            setError(
                err.response
                    ? "El servidor rechazó la solicitud (" + err.response.status + "). Revisá las fechas y los filtros."
                    : "No se pudo conectar con el servidor. Verificá que el backend esté en ejecución."
            );
        } finally {
            setCargando(false);
        }
    };

    const cancelarConfirmacion = () => {
        setMostrarModalConfirmacion(false);
    };

    // Accesibilidad del modal: Escape cierra y el foco entra al botón de confirmar
    useEffect(() => {
        if (!mostrarModalConfirmacion) return undefined;
        botonConfirmar.current?.focus();
        const onKey = (e) => { if (e.key === "Escape" && !cargando) setMostrarModalConfirmacion(false); };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [mostrarModalConfirmacion, cargando]);

    const periodoInvalido =
        inputDTO.fechaDesde && inputDTO.fechaHasta && inputDTO.fechaHasta < inputDTO.fechaDesde;

    return (
        <main className="bv-page">
            <header className="bv-hero">
                <p className="bv-eyebrow">Bodegas · Ranking de reseñas</p>
                <h1>
                    Bon<span>Vino</span>
                </h1>
                <p className="bv-lede">Encontrá el vino correcto: los 10 mejor puntuados según reseñas de sommelier.</p>
            </header>

            {!mostrarFormulario && (
                <button id="generar-ranking" className="bv-btn bv-btn-primary" onClick={mostrarFormularioHandler}>
                    Generar ranking de vinos
                </button>
            )}

            {mostrarFormulario && (
                <form className="bv-card" onSubmit={handleSubmit} aria-labelledby="bv-form-title" noValidate={false}>
                    <h2 id="bv-form-title">Parámetros del reporte</h2>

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

                    <label>
                        Tipo de reseña
                        <select name="tipoReseña" value={inputDTO.tipoReseña} onChange={handleChange} required>
                            <option value="">Seleccionar</option>
                            <option value="premium">Premium</option>
                            <option value="normal">Normal</option>
                            <option value="amigos">Amigos</option>
                        </select>
                    </label>

                    <label>
                        Tipo de visualización
                        <select name="tipoVisualizacion" value={inputDTO.tipoVisualizacion} onChange={handleChange} required>
                            <option value="">Seleccionar</option>
                            <option value="excel">Excel</option>
                            <option value="pdf">PDF</option>
                            <option value="pantalla">Pantalla</option>
                        </select>
                    </label>

                    <button id="generar-reporte" className="bv-btn bv-btn-primary" type="submit" disabled={!!periodoInvalido}>
                        Generar reporte
                    </button>
                </form>
            )}

            {mostrarModalConfirmacion && (
                <>
                    <div className="modal-overlay" onClick={cargando ? undefined : cancelarConfirmacion} />
                    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="bv-modal-title">
                        <h3 id="bv-modal-title">¿Está seguro que desea generar el reporte?</h3>
                        <div className="bv-actions">
                            <button
                                id="confirmar-reporte"
                                ref={botonConfirmar}
                                className="bv-btn bv-btn-primary"
                                onClick={confirmarReporte}
                                disabled={cargando}
                            >
                                {cargando ? "Generando…" : "Sí, generar"}
                            </button>
                            <button
                                id="cancelar-reporte"
                                className="bv-btn bv-btn-ghost"
                                onClick={cancelarConfirmacion}
                                disabled={cargando}
                            >
                                No, cancelar
                            </button>
                        </div>
                    </div>
                </>
            )}

            <div className="bv-feedback" aria-live="polite">
                {mensajeExito && <p className="bv-ok">Reporte generado exitosamente.</p>}
                {error && <p className="bv-error" role="alert">{error}</p>}
            </div>
        </main>
    );
}

export default ReporteForm;
