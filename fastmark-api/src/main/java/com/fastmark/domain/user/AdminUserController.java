package com.fastmark.domain.user;

import com.fastmark.domain.tenant.TenantRepository;
import com.fastmark.infra.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;

    // ===== DTOs =====

    public record UserResponse(
        UUID id,
        String name,
        String email,
        String role,
        Boolean active,
        UUID tenantId,
        String tenantName,
        LocalDateTime lastLogin,
        LocalDateTime createdAt
    ) {
        static UserResponse from(User u) {
            return new UserResponse(
                u.getId(), u.getName(), u.getEmail(),
                u.getRole().name(), u.getActive(),
                u.getTenant() != null ? u.getTenant().getId() : null,
                u.getTenant() != null ? u.getTenant().getName() : null,
                u.getLastLogin(), u.getCreatedAt()
            );
        }
    }

    public record UpdatePasswordRequest(
        @NotBlank String newPassword
    ) {}

    // ===== ENDPOINTS =====

    @GetMapping
    public ResponseEntity<List<UserResponse>> listAll() {
        return ResponseEntity.ok(
            userRepository.findAll().stream()
                .map(UserResponse::from)
                .toList()
        );
    }

    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<UserResponse>> listByTenant(@PathVariable UUID tenantId) {
        return ResponseEntity.ok(
            userRepository.findByTenantId(tenantId).stream()
                .map(UserResponse::from)
                .toList()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getById(@PathVariable UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));
        return ResponseEntity.ok(UserResponse.from(user));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<UserResponse> toggleActive(@PathVariable UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));
        user.setActive(!user.getActive());
        return ResponseEntity.ok(UserResponse.from(userRepository.save(user)));
    }

    @PatchMapping("/{id}/password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @PathVariable UUID id,
            @Valid @RequestBody UpdatePasswordRequest req) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Senha atualizada com sucesso"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        // Não permite deletar o admin global
        if (user.getRole() == UserRole.ADMIN && user.getTenant() == null) {
            throw BusinessException.forbidden("Não é possível remover o administrador global");
        }

        userRepository.delete(user);
        return ResponseEntity.noContent().build();
    }
}
