package com.fastmark.domain.user;

import com.fastmark.infra.exception.BusinessException;
import com.fastmark.infra.security.OwnerContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/me")
@RequiredArgsConstructor
public class MeController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public record MeResponse(
        UUID id,
        String name,
        String email,
        String role,
        UUID tenantId,
        String tenantName,
        LocalDateTime lastLogin
    ) {
        static MeResponse from(User u) {
            return new MeResponse(
                u.getId(), u.getName(), u.getEmail(), u.getRole().name(),
                u.getTenant() != null ? u.getTenant().getId() : null,
                u.getTenant() != null ? u.getTenant().getName() : null,
                u.getLastLogin()
            );
        }
    }

    public record UpdateMeRequest(
        @NotBlank String name,
        @NotBlank @Email String email
    ) {}

    public record ChangePasswordRequest(
        @NotBlank String currentPassword,
        @NotBlank @Size(min = 6) String newPassword
    ) {}

    @GetMapping
    public ResponseEntity<MeResponse> me() {
        User user = userRepository.findById(OwnerContext.currentUser().getId())
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));
        return ResponseEntity.ok(MeResponse.from(user));
    }

    @PutMapping
    public ResponseEntity<MeResponse> updateMe(@Valid @RequestBody UpdateMeRequest req) {
        User user = userRepository.findById(OwnerContext.currentUser().getId())
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        if (!user.getEmail().equalsIgnoreCase(req.email())
                && userRepository.existsByEmail(req.email())) {
            throw BusinessException.conflict("Email já cadastrado");
        }

        user.setName(req.name());
        user.setEmail(req.email());
        return ResponseEntity.ok(MeResponse.from(userRepository.save(user)));
    }

    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        User user = userRepository.findById(OwnerContext.currentUser().getId())
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw BusinessException.badRequest("Senha atual incorreta");
        }

        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Senha alterada com sucesso"));
    }
}
