package com.ecopoints.tracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record RecyclingEventDto(
        Long id,
        Long householdId,
        String householdCode,
        String householdName,
        String material,
        String materialDisplayName,
        BigDecimal weightKg,
        BigDecimal ecoPoints,
        BigDecimal co2SavedKg,
        LocalDate eventDate,
        String notes,
        LocalDateTime createdAt
) {
}
