package com.fastmark.domain.passwordreset;

import com.fastmark.domain.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/auth/password-reset")
@RequiredArgsConstructor
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public record ValidateRequest(@NotBlank String token) {}

    public record ConfirmRequest(
        @NotBlank String token,
        @NotBlank @Size(min = 6) String newPassword
    ) {}

    public record ValidateResponse(
        boolean valid,
        String name,
        String email,
        LocalDateTime expiresAt
    ) {}

    @PostMapping("/validate")
    public ResponseEntity<ValidateResponse> validate(@Valid @RequestBody ValidateRequest req) {
        PasswordResetToken token = passwordResetService.validate(req.token());
        User user = token.getUser();
        return ResponseEntity.ok(new ValidateResponse(
                true, user.getName(), user.getEmail(), token.getExpiresAt()
        ));
    }

    @PostMapping("/confirm")
    public ResponseEntity<Map<String, String>> confirm(@Valid @RequestBody ConfirmRequest req) {
        passwordResetService.redeem(req.token(), req.newPassword());
        return ResponseEntity.ok(Map.of("message", "Senha redefinida com sucesso"));
    }
}
