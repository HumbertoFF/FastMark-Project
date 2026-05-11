package com.fastmark.infra.security;

import com.fastmark.domain.user.User;
import com.fastmark.domain.tenant.Tenant;
import com.fastmark.infra.exception.BusinessException;
import org.springframework.security.core.context.SecurityContextHolder;

public class OwnerContext {

    // Retorna o usuário autenticado
    public static User currentUser() {
        Object principal = SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        if (principal instanceof User user) {
            return user;
        }
        throw BusinessException.forbidden("Usuário não autenticado");
    }

    // Retorna o tenant do usuário autenticado
    public static Tenant currentTenant() {
        User user = currentUser();
        Tenant tenant = user.getTenant();
        if (tenant == null) {
            throw BusinessException.forbidden("Usuário não está vinculado a um estabelecimento");
        }
        return tenant;
    }

    // Retorna o tenantId do usuário autenticado
    public static java.util.UUID currentTenantId() {
        return currentTenant().getId();
    }
}
