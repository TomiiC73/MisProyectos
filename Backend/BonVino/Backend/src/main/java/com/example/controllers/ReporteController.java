package com.example.controllers;

import com.example.dto.InputDTO;
import com.example.services.ReporteService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;

@Slf4j
@RestController
@RequestMapping("/vinos")
@CrossOrigin(origins = "http://localhost:3000")

public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    @PostMapping("/reporte-ranking-vinos")
    // synchronized: de a un reporte por vez, todos escriben el mismo archivo de salida
    public synchronized org.springframework.http.ResponseEntity<String> generarRankingVinos(@RequestBody InputDTO inputDTO) throws IOException {

        try {
            reporteService.generarReporte(inputDTO);
            return org.springframework.http.ResponseEntity.ok("Reporte generado exitosamente.");

        } catch (IllegalArgumentException | java.time.format.DateTimeParseException e) {
            log.warn("Solicitud inválida: {}", e.getMessage());
            return org.springframework.http.ResponseEntity.badRequest().body("Solicitud inválida: " + e.getMessage());

        } catch (IOException e) {
            log.error("Error al generar el reporte: {}", e.getMessage());
            return org.springframework.http.ResponseEntity.status(500).body("Error al generar el reporte.");
        }
    }
}