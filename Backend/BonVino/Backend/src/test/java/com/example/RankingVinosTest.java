package com.example;

import com.example.dto.VinoRankingDTO;
import com.example.entidades.Reseña;
import com.example.entidades.Vino;
import com.example.gestor.GestorRankingVinos;
import com.example.interfaces.InterfazRankingVinos;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

// Pruebas unitarias (sin Spring ni base) de la logica del ranking.
class RankingVinosTest {

    private static final LocalDate[] ENERO = {LocalDate.of(2024, 1, 1), LocalDate.of(2024, 1, 31)};

    private static Reseña reseña(String fecha, String tipo, long calificacion) {
        Reseña r = new Reseña();
        r.setFechaReseña(fecha);
        r.setTipoReseña(tipo);
        r.setCalificacion(calificacion);
        return r;
    }

    private static Vino vino(Reseña... reseñas) {
        Vino v = new Vino();
        v.setReseñas(new ArrayList<>(List.of(reseñas)));
        return v;
    }

    @Test
    void alcanzaConUnaReseñaEnElPeriodoAunqueLaUltimaEsteAfuera() {
        // Antes solo contaba la ultima reseña: este vino quedaba excluido por error
        Vino v = vino(reseña("2024-01-10", "premium", 5), reseña("2024-06-01", "premium", 3));
        assertTrue(v.tenesReseñasEnPeriodo(ENERO, "premium"));
    }

    @Test
    void sinReseñasEnElPeriodoNoEntra() {
        Vino v = vino(reseña("2023-12-31", "premium", 5), reseña("2024-02-01", "premium", 4));
        assertFalse(v.tenesReseñasEnPeriodo(ENERO, "premium"));
    }

    @Test
    void filtraPorTipoYTratamientoDeAmigos() {
        Vino v = vino(reseña("2024-01-10", "amigo", 4), reseña("2024-01-11", "normal", 2));
        assertTrue(v.tenesReseñasEnPeriodo(ENERO, "amigos"));
        assertTrue(v.tenesReseñasEnPeriodo(ENERO, "normal"));
        assertFalse(v.tenesReseñasEnPeriodo(ENERO, "premium"));
    }

    @Test
    void sinTipoSeUsanLasDeSommelier() {
        Vino v = vino(reseña("2024-01-10", "normal", 4));
        assertFalse(v.tenesReseñasEnPeriodo(ENERO));
    }

    @Test
    void promedioSoloDelTipoYPeriodoElegidos() {
        Vino v = vino(
                reseña("2024-01-05", "premium", 5),
                reseña("2024-01-06", "premium", 4),
                reseña("2024-01-07", "normal", 1),
                reseña("2024-03-01", "premium", 1));
        assertEquals(4.5, v.calcularPromedioEnPeriodo(ENERO[0], ENERO[1], "premium"));
        assertEquals(1.0, v.calcularPromedioEnPeriodo(ENERO[0], ENERO[1], "normal"));
        assertEquals(0.0, v.calcularPromedioEnPeriodo(ENERO[0], ENERO[1], "amigos"));
    }

    @Test
    void extremosDelPeriodoSonInclusivos() {
        Vino v = vino(reseña("2024-01-01", "premium", 3), reseña("2024-01-31", "premium", 5));
        assertEquals(4.0, v.calcularPromedioEnPeriodo(ENERO[0], ENERO[1], "premium"));
    }

    @Test
    void ordenaPorPromedioYDesempataPorNombre() {
        List<String[]> filas = new ArrayList<>(List.of(
                new String[]{"Zeta", "4.0"},
                new String[]{"Alfa", "4.0"},
                new String[]{"Mejor", "4.8"}));
        List<String[]> orden = new GestorRankingVinos().ordenarVinos(filas);
        assertEquals("Mejor", orden.get(0)[0]);
        assertEquals("Alfa", orden.get(1)[0]);
        assertEquals("Zeta", orden.get(2)[0]);
    }

    @Test
    void cadaOpcionDelFormularioEsUnTipoValido() {
        // El formulario mandaba "amigos", no se reconocía y salía el ranking premium
        InterfazRankingVinos interfaz = new InterfazRankingVinos();
        for (String tipo : List.of("premium", "normal", "amigo")) {
            assertEquals(tipo, interfaz.tomarTipoReseña(tipo));
        }
        assertNull(interfaz.tomarTipoReseña("amigos"));
    }

    @Test
    void unaVisualizacionInvalidaNoRepiteLaAnterior() {
        InterfazRankingVinos interfaz = new InterfazRankingVinos();
        assertEquals("pdf", interfaz.tomarTipoVisualizacion("pdf"));
        assertNull(interfaz.tomarTipoVisualizacion("word"));
    }

    @Test
    void laFilaDelRankingConservaElOrdenDeLosDatos() {
        VinoRankingDTO fila = VinoRankingDTO.desdeFila(1,
                new String[]{"Malbec", "8.5", "1000.0", "Bodega", "Tinto", "Cuyo", "Argentina"});
        assertEquals(new VinoRankingDTO(1, "Malbec", 8.5, 1000.0, "Bodega", "Tinto", "Cuyo", "Argentina"), fila);
    }

    @Test
    void elRankingSeLimitaALosDiezMejores() {
        List<String[]> filas = new ArrayList<>();
        for (int i = 0; i < 15; i++) {
            filas.add(new String[]{"Vino" + i, String.valueOf(i)});
        }
        List<String[]> orden = new GestorRankingVinos().ordenarVinos(filas);
        assertEquals(10, orden.size());
        assertEquals("Vino14", orden.get(0)[0]);
    }
}
