package com.ecopoints.tracker.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RewardRedemptionDto(
        Long id,
        Long householdId,
        String householdCode,
        String householdName,
        Long rewardItemId,
        String rewardTitle,
        String rewardCategory,
        BigDecimal pointsSpent,
        String voucherCode,
        LocalDateTime redeemedAt
) {
}
