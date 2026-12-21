package com.ecopoints.tracker.dto;

import java.math.BigDecimal;
import java.util.List;

public record CommunityReportResponse(
        int totalHouseholds,
        int totalEvents,
        BigDecimal totalWeightKg,
        BigDecimal totalPointsEarned,
        BigDecimal totalPointsRedeemed,
        BigDecimal totalCo2SavedKg,
        BigDecimal monthlyGoalKg,
        BigDecimal currentMonthWeightKg,
        BigDecimal monthlyGoalProgressPercent,
        HouseholdSummaryDto topHousehold,
        List<LeaderboardEntryDto> leaderboard,
        List<String> districts,
        List<DistrictBreakdownDto> districtBreakdown,
        List<MaterialBreakdownDto> materialBreakdown,
        List<MonthlyTrendDto> monthlyTrend
) {
    public record LeaderboardEntryDto(
            int rank,
            Long id,
            String householdCode,
            String name,
            String district,
            int membersCount,
            BigDecimal totalWeightKg,
            BigDecimal totalPointsEarned,
            BigDecimal totalCo2SavedKg,
            int eventsCount,
            String tier,
            String tierLabel
    ) {
    }

    public record DistrictBreakdownDto(
            String district,
            int householdCount,
            BigDecimal totalWeightKg,
            BigDecimal totalPointsEarned,
            BigDecimal totalCo2SavedKg
    ) {
    }

    public record MaterialBreakdownDto(
            String material,
            String displayName,
            BigDecimal totalWeightKg,
            BigDecimal totalPoints,
            BigDecimal co2SavedKg,
            int eventCount,
            BigDecimal sharePercent
    ) {
    }

    public record MonthlyTrendDto(
            String month,
            String label,
            BigDecimal totalWeightKg,
            BigDecimal totalPoints,
            int eventCount
    ) {
    }
}
