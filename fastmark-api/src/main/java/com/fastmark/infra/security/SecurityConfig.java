package com.fastmark.infra.security;

import com.fastmark.domain.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final TokenFilter tokenFilter;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth

                // ===== ROTAS PÚBLICAS =====
                .requestMatchers("/auth/login").permitAll()
                .requestMatchers("/auth/password-reset/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/api-docs/**", "/v3/api-docs/**").permitAll()

                // Rotas públicas do cliente (por slug do tenant)
                .requestMatchers(HttpMethod.GET,  "/public/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/public/**").permitAll()

                // Link de cancelamento via hash (sem login)
                .requestMatchers(HttpMethod.GET,    "/booking/cancel/**").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/booking/cancel/**").permitAll()

                // ===== PERFIL DO USUÁRIO AUTENTICADO =====
                .requestMatchers("/me/**").authenticated()

                // ===== ROTAS DO DONO DO ESTABELECIMENTO =====
                .requestMatchers("/owner/**").hasAnyRole("OWNER", "ADMIN")

                // ===== ROTAS DO ADMINISTRADOR FASTMARK =====
                .requestMatchers("/admin/**").hasRole("ADMIN")

                // Qualquer outra rota precisa de autenticação
                .anyRequest().authenticated()
            )
            .addFilterBefore(tokenFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(allowedOrigins.split(",")));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        return new UrlBasedCorsConfigurationSource() {{
            registerCorsConfiguration("/**", config);
        }};
    }

    @Bean
    public AuthenticationManager authenticationManager(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        return authentication -> {
            String email = authentication.getName();
            String password = authentication.getCredentials().toString();
            var user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new BadCredentialsException("Usuário não encontrado"));
            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                throw new BadCredentialsException("Senha inválida");
            }
            return new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
        };
    }
}
