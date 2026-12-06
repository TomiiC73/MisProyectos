package ar.edu.utn.frc.backend.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// Incidente de una prueba (el vehículo salió del radio o entró a una zona restringida).
// Antes se guardaban en una lista en memoria y se perdían al reiniciar.
@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "Incidentes")
public class Incidente {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "incidente_generator")
    @SequenceGenerator(name = "incidente_generator", sequenceName = "incidentes_seq", allocationSize = 1)
    private Long id;

    @Column(name = "PRUEBA_ID", nullable = false)
    private Long pruebaId;

    @Column(name = "PATENTE", nullable = false)
    private String patente;

    @Column(name = "INTERESADO_NOMBRE")
    private String interesadoNombre;

    @Column(name = "INTERESADO_APELLIDO")
    private String interesadoApellido;

    @Column(name = "EMPLEADO_NOMBRE")
    private String nombreEmpleado;

    @Column(name = "EMPLEADO_APELLIDO")
    private String apellidoEmpleado;

    // Mismo formato que el resto de las fechas del sistema: yyyy-MM-dd HH:mm:ss
    @Column(name = "FECHA_HORA", nullable = false)
    private String fechaHora;

    @Column(name = "DESCRIPCION")
    private String descripcion;
}
