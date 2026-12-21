package com.ecopoints.tracker.dto;

import java.math.BigDecimal;

public record MaterialInfoDto(
        String code,
        String displayName,
        int pointsPerKg,
        BigDecimal co2SavedPerKg
) {
}
