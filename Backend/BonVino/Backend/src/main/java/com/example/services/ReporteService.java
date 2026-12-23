package com.example.services;

import com.example.dto.InputDTO;
import com.example.dto.VinoRankingDTO;
import com.example.entidades.*;
import com.example.repositorios.VinoRepository;
import com.example.gestor.GestorRankingVinos;
import com.example.interfaces.InterfazRankingVinos;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Component
public class ReporteService {

    // archivo y nombreArchivo solo vienen en Excel y PDF; en pantalla alcanza con los vinos.
    public record Reporte(List<VinoRankingDTO> vinos, String nombreArchivo, byte[] archivo) {}

    private final VinoRepository vinoRepository;
    private final GestorRankingVinos gestorRankingVinos;
    private final InterfazRankingVinos interfazRankingVinos;

    @Autowired
    public ReporteService(VinoRepository vinoRepository, GestorRankingVinos gestorRankingVinos,
                          InterfazRankingVinos interfazRankingVinos) {
        this.vinoRepository = vinoRepository;
        this.gestorRankingVinos = gestorRankingVinos;
        this.interfazRankingVinos = interfazRankingVinos;
    }

    public Reporte generarReporte(InputDTO inputDTO) throws IOException {
        List<Vino> vinos = vinoRepository.findAll();
        Vino[] arregloDeVinos = vinos.toArray(new Vino[0]);

        interfazRankingVinos.habilitar();
        gestorRankingVinos.opcionGenerarRankingVinos();
        LocalDate fechaDesde = interfazRankingVinos.tomarFechaDesde(inputDTO.getFechaDesde());
        LocalDate fechaHasta = interfazRankingVinos.tomarFechaHasta(inputDTO.getFechaHasta());

        if (!interfazRankingVinos.validarPeriodo(fechaDesde, fechaHasta)) {
            throw new IllegalArgumentException("La fecha desde no puede ser posterior a la fecha hasta.");
        }
        gestorRankingVinos.tomarFechaDesdeYHasta(fechaDesde, fechaHasta);

        String tipoReseña = interfazRankingVinos.tomarTipoReseña(inputDTO.getTipoReseña());
        if (tipoReseña == null) {
            throw new IllegalArgumentException("El tipo de reseña tiene que ser premium, amigo o normal.");
        }
        gestorRankingVinos.tomarTipoReseña(tipoReseña);

        String tipoVisualizacion = interfazRankingVinos.tomarTipoVisualizacion(inputDTO.getTipoVisualizacion());
        if (tipoVisualizacion == null) {
            throw new IllegalArgumentException("El tipo de visualización tiene que ser pantalla, excel o pdf.");
        }
        gestorRankingVinos.tomarTipoVisualizacion(tipoVisualizacion);

        boolean confirmacion = interfazRankingVinos.tomarConfirmacionGeneracionReporte(inputDTO.getConfirmacion());
        gestorRankingVinos.tomarConfirmacionGenerarReporte(confirmacion);

        List<String[]> vinosFiltrados = gestorRankingVinos.buscarVinosConReseñaEnPeriodo(arregloDeVinos, new LocalDate[]{fechaDesde, fechaHasta}, tipoReseña);
        List<String[]> vinosOrdenados = gestorRankingVinos.ordenarVinos(vinosFiltrados);

        if ("excel".equals(tipoVisualizacion)) {
            gestorRankingVinos.exportarExcel(vinosOrdenados);
            return archivo("ReporteRankingVinos.xlsx", vinosOrdenados);
        }
        if ("pdf".equals(tipoVisualizacion)) {
            gestorRankingVinos.exportarPDF(vinosOrdenados);
            return archivo("ReporteRankingVinos.pdf", vinosOrdenados);
        }
        return new Reporte(comoRanking(vinosOrdenados), null, null);
    }

    // Los exportadores escriben en el directorio de trabajo: se lee de ahí para devolverlo.
    private Reporte archivo(String nombre, List<String[]> filas) throws IOException {
        return new Reporte(comoRanking(filas), nombre, Files.readAllBytes(Path.of(nombre)));
    }

    private List<VinoRankingDTO> comoRanking(List<String[]> filas) {
        List<VinoRankingDTO> ranking = new ArrayList<>();
        for (String[] fila : filas) {
            ranking.add(VinoRankingDTO.desdeFila(ranking.size() + 1, fila));
        }
        return ranking;
    }
}