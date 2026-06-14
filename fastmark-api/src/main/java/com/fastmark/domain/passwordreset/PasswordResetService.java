package com.fastmark.domain.passwordreset;

import com.fastmark.domain.user.User;
import com.fastmark.infra.exception.BusinessException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.password-reset.ttl-hours:2}")
    private long ttlHours;

    @Value("${app.web.base-url:http://localhost:5173}")
    private String webBaseUrl;

    private static final SecureRandom RANDOM = new SecureRandom();

    @Transactional
    public GeneratedReset generateForUser(User user) {
        tokenRepository.invalidatePending(user.getId());

        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        PasswordResetToken entity = PasswordResetToken.builder()
                .user(user)
                .tokenHash(hash(rawToken))
                .expiresAt(LocalDateTime.now().plusHours(ttlHours))
                .build();

        tokenRepository.save(entity);

        String resetUrl = webBaseUrl.replaceAll("/+$", "") + "/reset-password?token=" + rawToken;

        log.info("\n========================================================================\n"
                + "[PASSWORD RESET] usuario: {} <{}>\n"
                + "[PASSWORD RESET] link  : {}\n"
                + "[PASSWORD RESET] expira: {} ({}h)\n"
                + "========================================================================",
                user.getName(), user.getEmail(), resetUrl, entity.getExpiresAt(), ttlHours);

        return new GeneratedReset(rawToken, resetUrl, entity.getExpiresAt(), ttlHours);
    }

    public PasswordResetToken validate(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw BusinessException.badRequest("Token invalido");
        }
        PasswordResetToken token = tokenRepository.findByTokenHash(hash(rawToken))
                .orElseThrow(() -> BusinessException.badRequest("Token invalido ou expirado"));

        if (!token.isValid()) {
            throw BusinessException.badRequest("Token invalido ou expirado");
        }
        return token;
    }

    @Transactional
    public void redeem(String rawToken, String newPassword) {
        if (newPassword == null || newPassword.length() < 6) {
            throw BusinessException.badRequest("A nova senha deve ter pelo menos 6 caracteres");
        }
        PasswordResetToken token = validate(rawToken);
        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        token.setUsedAt(LocalDateTime.now());
        tokenRepository.save(token);
    }

    private static String hash(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(raw.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (Exception e) {
            throw new IllegalStateException("Falha ao gerar hash do token", e);
        }
    }

    public record GeneratedReset(
        String rawToken,
        String resetUrl,
        LocalDateTime expiresAt,
        long ttlHours
    ) {}
}
