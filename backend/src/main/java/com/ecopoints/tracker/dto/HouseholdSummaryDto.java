package com.ecopoints.tracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record HouseholdSummaryDto(
        Long id,
        String householdCode,
        String name,
        String address,
        String district,
        Integer membersCount,
        String email,
        LocalDate joinedDate,
        BigDecimal totalPointsEarned,
        BigDecimal pointsRedeemed,
        BigDecimal availablePoints,
        BigDecimal totalWeightKg,
        BigDecimal totalCo2SavedKg,
        int eventsCount,
        String tier,
        String tierLabel,
        BigDecimal tierProgressPercent,
        BigDecimal nextTierPoints,
        BigDecimal pointsToNextTier
) {
}
