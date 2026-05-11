package com.fastmark.infra.security;

import com.fastmark.domain.user.User;
import com.fastmark.domain.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    // DTO de request
    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    // DTO de response
    public record LoginResponse(
        String token,
        String name,
        String role,
        String tenantId
    ) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElse(null);

        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Email ou senha inválidos"));
        }

        if (!user.isEnabled()) {
            return ResponseEntity.status(403)
                    .body(Map.of("error", "Usuário inativo"));
        }

        // Atualiza último login
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        String tenantId = user.getTenant() != null
                ? user.getTenant().getId().toString()
                : null;

        String token = jwtService.generateToken(
                user.getId(),
                user.getTenant() != null ? user.getTenant().getId() : null,
                user.getRole().name()
        );

        return ResponseEntity.ok(new LoginResponse(
                token,
                user.getName(),
                user.getRole().name(),
                tenantId
        ));
    }
}
