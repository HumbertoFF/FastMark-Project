package com.fastmark.domain.theme;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ThemeRepository extends JpaRepository<Theme, UUID> {
    List<Theme> findByActiveTrue();
    List<Theme> findByCategoryAndActiveTrue(String category);
}
