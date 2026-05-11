package com.fastmark.domain.theme;

import com.fastmark.infra.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admin/themes")
@RequiredArgsConstructor
public class AdminThemeController {

    private final ThemeRepository themeRepository;

    // ===== DTOs =====

    public record ThemeRequest(
        @NotBlank String name,
        @NotBlank String category,
        @NotBlank @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Cor inválida, use formato hex #RRGGBB")
        String primaryColor,
        @NotBlank @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Cor inválida, use formato hex #RRGGBB")
        String secondaryColor,
        @NotBlank @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Cor inválida, use formato hex #RRGGBB")
        String accentColor,
        @NotBlank @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Cor inválida, use formato hex #RRGGBB")
        String bgColor,
        @NotBlank @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Cor inválida, use formato hex #RRGGBB")
        String textColor
    ) {}

    public record ThemeResponse(
        UUID id,
        String name,
        String category,
        String primaryColor,
        String secondaryColor,
        String accentColor,
        String bgColor,
        String textColor,
        Boolean active
    ) {
        static ThemeResponse from(Theme t) {
            return new ThemeResponse(
                t.getId(), t.getName(), t.getCategory(),
                t.getPrimaryColor(), t.getSecondaryColor(),
                t.getAccentColor(), t.getBgColor(),
                t.getTextColor(), t.getActive()
            );
        }
    }

    // ===== ENDPOINTS =====

    @GetMapping
    public ResponseEntity<List<ThemeResponse>> listAll() {
        return ResponseEntity.ok(
            themeRepository.findAll().stream()
                .map(ThemeResponse::from)
                .toList()
        );
    }

    @GetMapping("/active")
    public ResponseEntity<List<ThemeResponse>> listActive() {
        return ResponseEntity.ok(
            themeRepository.findByActiveTrue().stream()
                .map(ThemeResponse::from)
                .toList()
        );
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ThemeResponse>> listByCategory(@PathVariable String category) {
        return ResponseEntity.ok(
            themeRepository.findByCategoryAndActiveTrue(category).stream()
                .map(ThemeResponse::from)
                .toList()
        );
    }

    @PostMapping
    public ResponseEntity<ThemeResponse> create(@Valid @RequestBody ThemeRequest req) {
        Theme theme = Theme.builder()
                .name(req.name())
                .category(req.category())
                .primaryColor(req.primaryColor())
                .secondaryColor(req.secondaryColor())
                .accentColor(req.accentColor())
                .bgColor(req.bgColor())
                .textColor(req.textColor())
                .active(true)
                .build();

        return ResponseEntity.status(201).body(ThemeResponse.from(themeRepository.save(theme)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ThemeResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody ThemeRequest req) {

        Theme theme = themeRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Tema não encontrado"));

        theme.setName(req.name());
        theme.setCategory(req.category());
        theme.setPrimaryColor(req.primaryColor());
        theme.setSecondaryColor(req.secondaryColor());
        theme.setAccentColor(req.accentColor());
        theme.setBgColor(req.bgColor());
        theme.setTextColor(req.textColor());

        return ResponseEntity.ok(ThemeResponse.from(themeRepository.save(theme)));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ThemeResponse> toggleActive(@PathVariable UUID id) {
        Theme theme = themeRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound("Tema não encontrado"));
        theme.setActive(!theme.getActive());
        return ResponseEntity.ok(ThemeResponse.from(themeRepository.save(theme)));
    }
}
