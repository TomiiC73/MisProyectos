package ar.edu.utn.frc.backend.repositorios;

import ar.edu.utn.frc.backend.entities.Incidente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidenteRepositorio extends JpaRepository<Incidente, Long> {

    List<Incidente> findAllByOrderByFechaHoraAsc();

    // true si la prueba ya tiene un incidente registrado en o después de ese momento
    boolean existsByPruebaIdAndFechaHoraGreaterThanEqual(Long pruebaId, String fechaHora);
}
