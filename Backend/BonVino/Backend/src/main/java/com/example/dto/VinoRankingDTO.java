package com.example.dto;

// Una fila del ranking, lista para mostrar en pantalla.
public record VinoRankingDTO(
        int puesto,
        String nombre,
        double puntaje,
        double precio,
        String bodega,
        String varietal,
        String region,
        String pais
) {
    // El gestor arma cada fila como: nombre, promedio, precio, bodega, varietal, región y país.
    public static VinoRankingDTO desdeFila(int puesto, String[] fila) {
        return new VinoRankingDTO(puesto, fila[0], Double.parseDouble(fila[1]), Double.parseDouble(fila[2]),
                fila[3], fila[4], fila[5], fila[6]);
    }
}
