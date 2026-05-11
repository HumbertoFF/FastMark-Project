package com.fastmark.domain.appointment;

public enum AppointmentStatus {
    PENDING,    // aguardando confirmação
    CONFIRMED,  // confirmado
    CANCELLED,  // cancelado
    COMPLETED,  // concluído
    NO_SHOW     // cliente não compareceu
}
