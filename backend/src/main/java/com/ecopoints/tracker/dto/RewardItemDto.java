package com.ecopoints.tracker.dto;

import java.math.BigDecimal;

public record RewardItemDto(
        Long id,
        String title,
        String description,
        String category,
        BigDecimal pointsCost,
        Integer stock,
        String badgeIcon,
        boolean active
) {
}
