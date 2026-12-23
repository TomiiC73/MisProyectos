package com.example.controllers;

import com.example.dto.InputDTO;
import com.example.services.ReporteService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.time.format.DateTimeParseException;

@Slf4j
@RestController
@RequestMapping("/vinos")
@CrossOrigin(origins = "http://localhost:3000")

public class ReporteController {

    private static final MediaType EXCEL =
            MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

    @Autowired
    private ReporteService reporteService;

    // "pantalla" devuelve el ranking en JSON; "excel" y "pdf", el archivo para descargar.
    @PostMapping("/reporte-ranking-vinos")
    // synchronized: de a un reporte por vez, todos escriben el mismo archivo de salida
    public synchronized ResponseEntity<?> generarRankingVinos(@RequestBody InputDTO inputDTO) throws IOException {

        try {
            ReporteService.Reporte reporte = reporteService.generarReporte(inputDTO);

            if (reporte.archivo() == null) {
                return ResponseEntity.ok(reporte.vinos());
            }
            return ResponseEntity.ok()
                    .contentType(reporte.nombreArchivo().endsWith(".pdf") ? MediaType.APPLICATION_PDF : EXCEL)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            ContentDisposition.attachment().filename(reporte.nombreArchivo()).build().toString())
                    .body(reporte.archivo());

        } catch (IllegalArgumentException | DateTimeParseException e) {
            log.warn("Solicitud inválida: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Solicitud inválida: " + e.getMessage());

        } catch (IOException e) {
            log.error("Error al generar el reporte: {}", e.getMessage());
            return ResponseEntity.status(500).body("Error al generar el reporte.");
        }
    }
}
