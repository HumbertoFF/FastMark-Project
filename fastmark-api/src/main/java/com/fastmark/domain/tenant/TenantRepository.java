package com.fastmark.domain.tenant;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface TenantRepository extends JpaRepository<Tenant, UUID> {
    Optional<Tenant> findBySlug(String slug);
     boolean existsBySlug(String slug);
    @Query("SELECT t FROM Tenant t WHERE t.slug = :slug AND t.active = true")
    Optional<Tenant> findBySlugAndActiveTrue(@Param("slug") String slug);
}

