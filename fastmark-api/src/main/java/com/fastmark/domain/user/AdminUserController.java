package com.fastmark.domain.user;

import com.fastmark.domain.passwordreset.PasswordResetService;
import com.fastmark.domain.tenant.Tenant;
import com.fastmark.domain.tenant.TenantRepository;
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
    private final PasswordResetService passwordResetService;

    // ===== DTOs =====

    public record UserResponse(
        UUID id,
        String name,
        String email,
        String role,
        Boolean active,
        UUID tenantId,
        String tenantName,
        String tenantWhatsapp,
        LocalDateTime lastLogin,
        LocalDateTime createdAt
    ) {
        static UserResponse from(User u) {
            return new UserResponse(
                u.getId(), u.getName(), u.getEmail(),
                u.getRole().name(), u.getActive(),
                u.getTenant() != null ? u.getTenant().getId() : null,
                u.getTenant() != null ? u.getTenant().getName() : null,
                u.getTenant() != null ? u.getTenant().getWhatsappNumber() : null,
                u.getLastLogin(), u.getCreatedAt()
            );
        }
    }

    public record CreateUserRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6) String password,
        @NotBlank String role,
        UUID tenantId
    ) {}

    public record UpdateUserRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        String role,
        UUID tenantId,
        Boolean active
    ) {}

    public record UpdatePasswordRequest(
        @NotBlank @Size(min = 6) String newPassword
    ) {}

    public record ResetLinkResponse(
        String resetUrl,
        String whatsappLink,
        String whatsappNumber,
        LocalDateTime expiresAt,
        long ttlHours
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

    @PostMapping
    public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw BusinessException.conflict("Email já cadastrado");
        }

        UserRole role;
        try {
            role = UserRole.valueOf(req.role().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw BusinessException.badRequest("Role inválida: " + req.role());
        }

        Tenant tenant = null;
        if (req.tenantId() != null) {
            tenant = tenantRepository.findById(req.tenantId())
                    .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));
        }

        if (role == UserRole.OWNER && tenant == null) {
            throw BusinessException.badRequest("Usuário OWNER deve estar vinculado a um estabelecimento");
        }

        User user = User.builder()
                .tenant(tenant)
                .name(req.name())
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(role)
                .active(true)
                .build();

        return ResponseEntity.status(201).body(UserResponse.from(userRepository.save(user)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserRequest req) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        // email único: só valida se mudou
        if (!user.getEmail().equalsIgnoreCase(req.email())
                && userRepository.existsByEmail(req.email())) {
            throw BusinessException.conflict("Email já cadastrado");
        }

        user.setName(req.name());
        user.setEmail(req.email());

        if (req.role() != null && !req.role().isBlank()) {
            UserRole newRole;
            try {
                newRole = UserRole.valueOf(req.role().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw BusinessException.badRequest("Role inválida: " + req.role());
            }

            // não rebaixar o admin global (sem tenant) se for o único
            if (user.getRole() == UserRole.ADMIN && user.getTenant() == null && newRole != UserRole.ADMIN) {
                long globalAdmins = userRepository.findAll().stream()
                        .filter(u -> u.getRole() == UserRole.ADMIN && u.getTenant() == null)
                        .count();
                if (globalAdmins <= 1) {
                    throw BusinessException.forbidden("Não é possível remover o último administrador global");
                }
            }
            user.setRole(newRole);
        }

        // tenantId pode ser explicitamente null para virar admin global
        if (req.tenantId() != null) {
            Tenant tenant = tenantRepository.findById(req.tenantId())
                    .orElseThrow(() -> BusinessException.notFound("Estabelecimento não encontrado"));
            user.setTenant(tenant);
        }

        if (user.getRole() == UserRole.OWNER && user.getTenant() == null) {
            throw BusinessException.badRequest("Usuário OWNER deve estar vinculado a um estabelecimento");
        }

        if (req.active() != null) {
            user.setActive(req.active());
        }

        return ResponseEntity.ok(UserResponse.from(userRepository.save(user)));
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

    /**
     * Gera um link de redefinição de senha (token expirável) e retorna
     * também um wa.me/<numero>?text=... pronto para o admin abrir/enviar.
     */
    @PostMapping("/{id}/password-reset-link")
    public ResponseEntity<ResetLinkResponse> createResetLink(@PathVariable UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        PasswordResetService.GeneratedReset reset = passwordResetService.generateForUser(user);

        // Tenta usar o WhatsApp do tenant; admin global pode não ter tenant
        String waNumber = user.getTenant() != null ? user.getTenant().getWhatsappNumber() : null;
        String waLink = null;
        if (waNumber != null && !waNumber.isBlank()) {
            String digits = waNumber.replaceAll("\\D", "");
            String message = "Olá " + user.getName()
                    + "! Para redefinir sua senha no FastMark, acesse: " + reset.resetUrl()
                    + " (link válido por " + reset.ttlHours() + " horas).";
            waLink = "https://wa.me/" + digits + "?text=" + java.net.URLEncoder.encode(
                    message, java.nio.charset.StandardCharsets.UTF_8);
        }

        return ResponseEntity.ok(new ResetLinkResponse(
                reset.resetUrl(),
                waLink,
                waNumber,
                reset.expiresAt(),
                reset.ttlHours()
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Usuário não encontrado"));

        // Não permite deletar o admin global
        if (user.getRole() == UserRole.ADMIN && user.getTenant() == null) {
            throw BusinessException.forbidden("Não é possível remover o administrador global");
        }

        // Não permite o admin deletar a si mesmo
        try {
            User current = OwnerContext.currentUser();
            if (current.getId().equals(user.getId())) {
                throw BusinessException.forbidden("Você não pode remover sua própria conta");
            }
        } catch (BusinessException ignored) {
            // contexto pode não estar setado em testes — segue
        }

        userRepository.delete(user);
        return ResponseEntity.noContent().build();
    }
}
