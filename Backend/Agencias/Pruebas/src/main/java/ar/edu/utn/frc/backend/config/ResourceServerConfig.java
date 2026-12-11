package ar.edu.utn.frc.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class ResourceServerConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf().disable()
                .authorizeHttpRequests(authorize -> authorize

                        // Esta ruta puede ser accedida únicamente por usuarios autenticados con el rol de empleado
                        .requestMatchers(HttpMethod.POST,"/api/pruebas/crear-prueba").hasRole("EMPLEADO")

                        // Esta ruta puede ser accedida únicamente por usuarios autenticados con el rol de empleado
                        .requestMatchers("/api/posiciones/verificar").hasRole("EMPLEADO")

                        // Esta ruta puede ser accedida únicamente por usuarios autenticados con el rol de vehiculo
                        .requestMatchers(HttpMethod.PATCH,"/api/posiciones/agregar").hasRole("VEHICULO")

                        // Esta ruta puede ser accedida únicamente por usuarios autenticados con el rol de admin
                        .requestMatchers("/api/reportes/**").hasRole("ADMIN")

                        // Datos de clientes y cierre de pruebas: solo empleados
                        .requestMatchers(HttpMethod.GET, "/api/pruebas/en-curso").hasRole("EMPLEADO")
                        .requestMatchers(HttpMethod.PUT, "/api/pruebas/finalizar").hasRole("EMPLEADO")

                        // Los telefonos los consulta Notificaciones por localhost; el gateway no los publica (ver GWConfig)
                        .requestMatchers(HttpMethod.GET, "/api/pruebas/nros-telefono", "/api/pruebas/nro-telefono/*").permitAll()

                        // Publico: saludo, configuracion y la pagina de error de Spring
                        .requestMatchers("/api/pruebas/saludo", "/posiciones/configuracion", "/error").permitAll()

                        // Cualquier otra ruta exige un token valido
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));
        return http.build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        var jwtAuthenticationConverter = new JwtAuthenticationConverter();
        var grantedAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();

        // Se especifica el nombre del claim a analizar
        grantedAuthoritiesConverter.setAuthoritiesClaimName("authorities");
        // Se agrega este prefijo en la conversión por una convención de Spring
        grantedAuthoritiesConverter.setAuthorityPrefix("ROLE_");

        // Se asocia el conversor de Authorities al Bean que convierte el token JWT a un objeto Authorization
        jwtAuthenticationConverter.setJwtGrantedAuthoritiesConverter(grantedAuthoritiesConverter);

        // jwtAuthenticationConverter.setPrincipalClaimName("user_name");

        return jwtAuthenticationConverter;
    }
}
