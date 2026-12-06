package ar.edu.utn.frc.backend.services;

import ar.edu.utn.frc.backend.distancias.Coordenada;
import ar.edu.utn.frc.backend.dtosApiExterna.DTOPosicionAPI;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.service.spi.ServiceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
public class APIExternaService {

    private RestTemplate restTemplate;

    @Autowired
    public APIExternaService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    // Ultima ubicacion conocida de la agencia, usada si la API de la catedra no responde
    private static final Coordenada AGENCIA_POR_DEFECTO = new Coordenada(42.50886738457441, 1.5347139324337429);

    // Coordenadas de la agencia segun la configuracion externa; si no estan disponibles, la ultima conocida
    public Coordenada coordenadasAgencia() {
        DTOPosicionAPI config = getConfiguracionAPI();
        if (config != null && config.getCoordenadasAgencia() != null
                && config.getCoordenadasAgencia().getLatitud() != null
                && config.getCoordenadasAgencia().getLongitud() != null) {
            return new Coordenada(config.getCoordenadasAgencia().getLatitud(), config.getCoordenadasAgencia().getLongitud());
        }
        log.warn("Sin coordenadas de la agencia en la configuracion externa: se usa la ultima conocida.");
        return AGENCIA_POR_DEFECTO;
    }

    public DTOPosicionAPI getConfiguracionAPI() throws ServiceException {
        try {
            String apiUrl = "https://labsys.frc.utn.edu.ar/apps-disponibilizadas/backend/api/v1/configuracion/";
            return restTemplate.getForObject(apiUrl, DTOPosicionAPI.class);

        } catch (Exception e) {
            log.error("Error al obtener configuracion API", e);
            return null;
        }
    }
}