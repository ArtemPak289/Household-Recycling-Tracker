package com.ecopoints.tracker.dto;

import java.util.List;

public record HouseholdDetailDto(
        HouseholdSummaryDto household,
        List<RecyclingEventDto> events,
        List<RewardRedemptionDto> redemptions
) {
}
